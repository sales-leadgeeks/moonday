import { unlessItArrived } from '$lib/api/client';
import { t } from '$lib/i18n';
import { isEmotionLabel, UNKNOWN_CONFIDENCE } from '$lib/emotion/palette';
import { pulseForToken } from '$lib/moon/mouth';
import { uiStore } from '$lib/stores/ui.svelte';
import { CRISIS_CATEGORIES } from '$lib/safety/categories';
import type { Support } from '$lib/safety/card';
import type { UsedMemory } from '$lib/types/memory';
import type { ChatMessage } from './types';

/** Reading one `/api/chat` reply: the event stream, its validation, and what the moon does meanwhile. */

/** How long the moon stays gentle (no sparkles or bounce) after a message about somebody in danger. */
export const SAFETY_GENTLE_MS = 120_000;

/** Validates a `safety` payload; anything malformed is ignored. */
function parseSafety(raw: unknown): Support | undefined {
	if (!raw || typeof raw !== 'object') return undefined;
	const { flagged, category, language } = raw as Record<string, unknown>;
	const known = CRISIS_CATEGORIES.find((candidate) => candidate === category);
	if (flagged !== true || !known) return undefined;
	return { category: known, language: language === 'id' ? 'id' : 'en' };
}

/**
 * Coalesce streamed tokens into at most one state write per animation frame.
 *
 * Tokens arrive far faster than the screen repaints. Applying each one directly
 * re-renders the message bubble hundreds of times per reply and re-parses its
 * markdown from scratch on every update, which is quadratic in reply length.
 */
function createTokenBatcher(apply: (text: string) => void) {
	let pending = '';
	let handle: number | null = null;

	const flush = () => {
		handle = null;
		if (!pending) return;
		const text = pending;
		pending = '';
		apply(text);
	};

	return {
		push(text: string) {
			pending += text;
			if (handle !== null) return;
			if (typeof requestAnimationFrame === 'function') {
				handle = requestAnimationFrame(flush);
			} else {
				flush();
			}
		},
		/**
		 * Apply anything buffered right now. Must run before the local message ID is
		 * swapped for the server one, otherwise a late frame writes to an ID that no
		 * longer exists and the tail of the reply is silently dropped.
		 */
		flushNow() {
			if (handle !== null && typeof cancelAnimationFrame === 'function') {
				cancelAnimationFrame(handle);
			}
			handle = null;
			flush();
		}
	};
}

/**
 * Token batcher for an assistant reply that also drives the moon: every pushed
 * token pulses the mouth envelope (no reactive write), and every applied frame
 * keeps the turn activity at 'speaking'. `apply` is the loop's own closure, so
 * it keeps resolving the message by its current key after server IDs are adopted.
 */
export function createReplyTokenBatcher(apply: (text: string) => void) {
	const batcher = createTokenBatcher((text) => {
		apply(text);
		uiStore.setActivity('speaking');
	});
	return {
		push(text: string) {
			uiStore.mouth.pulse(pulseForToken(text));
			batcher.push(text);
		},
		flushNow() {
			batcher.flushNow();
		}
	};
}

export type ReplyTokenBatcher = ReturnType<typeof createReplyTokenBatcher>;

type StartEmotionUpdates = Pick<ChatMessage, 'emotionLabel' | 'moodScore' | 'emotionConfidence'>;

/**
 * Apply the SSE `start` emotion (the classification of the user's message) to the
 * user message (where the tag is shown), to the assistant reply (so its bubble moon
 * keeps the affect it responded to) and to the moon, then mark the turn as
 * speaking. Labels are validated before use; a missing confidence falls back to
 * `UNKNOWN_CONFIDENCE`.
 */
function applyStartEmotion(
	data: { emotion?: { primaryEmotion?: unknown; moodScore?: unknown; confidence?: unknown } },
	targets: {
		user: (updates: StartEmotionUpdates) => void;
		assistant: (updates: StartEmotionUpdates) => void;
	}
) {
	const emotion = data.emotion;
	if (emotion) {
		const label = isEmotionLabel(emotion.primaryEmotion) ? emotion.primaryEmotion : 'neutral';
		const moodScore = typeof emotion.moodScore === 'number' ? emotion.moodScore : 0;
		const confidence =
			typeof emotion.confidence === 'number' ? emotion.confidence : UNKNOWN_CONFIDENCE;
		const updates = { emotionLabel: label, moodScore, emotionConfidence: confidence };
		targets.user(updates);
		targets.assistant(updates);
		uiStore.setAffect({ label, confidence, moodScore });
	} else {
		const updates = { emotionLabel: 'neutral', moodScore: 0 };
		targets.user(updates);
		targets.assistant(updates);
	}
}

/**
 * Validate the `start` event's `usedMemories`: keep entries with string `id` and
 * `title` (they become `/memories?focus=<id>` links); anything else is dropped.
 */
export function parseUsedMemories(raw: unknown): UsedMemory[] {
	if (!Array.isArray(raw)) return [];
	return raw.flatMap((item) => {
		if (!item || typeof item !== 'object') return [];
		const { id, title, type, words } = item as Record<string, unknown>;
		if (typeof id !== 'string' || !id || typeof title !== 'string') return [];
		return [
			{
				id,
				title,
				type: typeof type === 'string' ? type : '',
				words: Array.isArray(words) ? words.filter((word) => typeof word === 'string') : []
			}
		];
	});
}

/** Events as sent by `/api/chat`; parsed JSON, so fields are validated where they are used. */
export interface StartEvent {
	type: 'start';
	conversationId: string;
	userMessageId: string;
	previousMessageId?: string | null;
	conversationTitle?: unknown;
	usedMemories?: unknown;
	emotion?: { primaryEmotion?: unknown; moodScore?: unknown; confidence?: unknown };
	safety?: unknown;
}

/** The reply is complete and stored. A title and suggestions follow in `done`, which may take a while. */
export interface StoredEvent {
	/** Somebody wrote in this conversation while the reply was being written. */
	wentOn?: boolean;
	assistantMessageId?: string;
	conversationId?: string;
}

export interface DoneEvent extends StoredEvent {
	type: 'done';
	userMessageId?: string;
	/** It was meant for the model on this machine, and so is what comes next. */
	isKeptLocal?: boolean;
	conversationTitle?: unknown;
	pendingMemories?: unknown;
}

type StreamEvent =
	| StartEvent
	| (StoredEvent & { type: 'stored' })
	| DoneEvent
	| { type: 'status'; message: string }
	| { type: 'token'; content: string }
	| { type: 'error'; error?: { code?: string; message?: string }; safety?: unknown };

/** Yields each complete event; a line that is not valid JSON is logged and skipped. */
async function* readEvents(
	reader: ReadableStreamDefaultReader<Uint8Array>
): AsyncGenerator<StreamEvent, void, unknown> {
	const decoder = new TextDecoder();
	let buffer = '';

	const parse = (line: string): StreamEvent | null => {
		const trimmed = line.trim();
		if (!trimmed.startsWith('data: ')) return null;
		try {
			return JSON.parse(trimmed.slice(6)) as StreamEvent;
		} catch {
			console.error('Skipped an unreadable line of the reply stream.');
			return null;
		}
	};

	while (true) {
		const { done, value } = await reader.read().catch(unlessItArrived);
		if (value && !done) buffer += decoder.decode(value, { stream: true });
		const lines = buffer.split('\n');
		// The last line may still be growing, unless nothing more will come.
		buffer = done ? '' : (lines.pop() ?? '');
		for (const line of lines) {
			const event = parse(line);
			if (event) yield event;
		}
		if (done) return;
	}
}

/**
 * Per-flow callbacks for {@link consumeChatStream}. `updateMessage` resolves the streaming assistant
 * message the way the flow needs, since sending may re-key its conversation.
 */
export interface ChatStreamHooks {
	updateMessage(updates: Partial<ChatMessage>): void;
	/**
	 * Updates the user message this reply responds to (start-event emotion). Runs
	 * after `onStart`, so send can resolve it by the adopted server ID.
	 */
	updateUserMessage(updates: Partial<ChatMessage>): void;
	tokenBatcher: ReplyTokenBatcher;
	/** The user's message is answered again as it was, not sent or changed. */
	sameWords?: boolean;
	/** Runs before the start emotion is applied (send adopts server IDs here). */
	onStart(data: StartEvent): void;
	/** Runs after buffered tokens are flushed. From here on the user may go on, and the moon is theirs again. */
	onStored(data: StoredEvent): void;
	/** What came after the reply. */
	onDone(data: DoneEvent): void;
	onError(message: string): void;
}

/**
 * Reads a reply to its end and applies the behaviour every flow shares. However it ends, buffered
 * text is applied, the moon goes idle and the reader is released.
 */
export async function consumeChatStream(
	reader: ReadableStreamDefaultReader<Uint8Array>,
	hooks: ChatStreamHooks
): Promise<void> {
	const { updateMessage, updateUserMessage, tokenBatcher } = hooks;
	const applySafety = (raw: unknown) => {
		const safety = parseSafety(raw);
		// An edit that is no longer worrying drops the card. The same words answered again never do.
		if (safety || !hooks.sameWords) updateUserMessage({ safety });
		if (safety) uiStore.setGentle(SAFETY_GENTLE_MS);
	};

	let isStored = false;
	const settle = (event: StoredEvent) => {
		if (isStored) return;
		tokenBatcher.flushNow();
		isStored = true;
		uiStore.setActivity('idle');
		hooks.onStored(event);
	};

	try {
		for await (const event of readEvents(reader)) {
			switch (event.type) {
				case 'start':
					hooks.onStart(event);
					applyStartEmotion(event, { user: updateUserMessage, assistant: updateMessage });
					applySafety(event.safety);
					break;
				case 'status':
					updateMessage({ status: event.message });
					// Re-arm the auto-idle so long tool calls keep the moon thinking.
					uiStore.setActivity('thinking');
					break;
				case 'token':
					tokenBatcher.push(event.content);
					break;
				case 'stored':
					settle(event);
					break;
				case 'done':
					settle(event);
					hooks.onDone(event);
					break;
				case 'error':
					// Only what comes after the reply failed.
					if (isStored) return;
					if (event.safety) applySafety(event.safety);
					hooks.onError(event.error?.message || t.errors.replyIncomplete);
					return;
			}
		}
	} finally {
		if (!isStored) {
			tokenBatcher.flushNow();
			// Flushing applies buffered text, which re-arms 'speaking'; the stream is over either way.
			uiStore.setActivity('idle');
		}
		reader.releaseLock();
	}
}
