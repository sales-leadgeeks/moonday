import { LOCAL_PROVIDER } from '../../config/provider-defaults';
import { withinReach } from '../db/client';
import { aiRouter } from '../ai/router';
import { createProviderError } from '../ai/errors';
import { sideTaskProvider } from '../ai/side-tasks';
import type { AIProviderName, ChatMessage, GenerateChatResult } from '../ai/types';
import type { ExecutionContext } from '../capabilities';
import { getConfig } from '../config';
import { runInBackground } from '../background';
import { condenseConversation } from '../conversations/summary';
import { logError } from '../logging';
import type { MemorySuggestion, UsedMemory } from '../../types/memory';
import { asksToRemember, extractMemories, mayHoldMemory } from '../memory/extract';
import { findRelevantMemories } from '../memory/retrieve';
import { storedTone, type HistoryRecord, type TurnEmotion } from './context';
import { classifyChatTurnError } from './errors';
import { createEventGuard, type ChatTurnEvent, type ChatTurnSafety } from './events';
import {
	closeAsyncIterator,
	generateAndPersistConversationTitle,
	isChatTurnCancelled,
	nextWithCancellation,
	persistCompletedAssistantTurn,
	throwIfCancelled
} from './lifecycle';

/** Everything decided before the provider is called. */
export type PreparedTurn = {
	userId: string;
	conversationId: string;
	conversationTitle: string | null;
	userMessageId: string;
	/** The message before it. */
	previousMessageId: string | null;
	userMessage: string;
	emotion: TurnEmotion;
	usedMemories: UsedMemory[];
	/** Crisis flag of the answered message; its guidance is already in `chatMessages`. */
	safety?: ChatTurnSafety;
	chatMessages: ChatMessage[];
	historyRecords: HistoryRecord[];
	provider?: AIProviderName;
	model?: string;
	temperature: number;
	stream: boolean;
	enableWebSearch: boolean;
	executionContext: ExecutionContext;
	/** Replace the replies this user message already has instead of adding another. */
	replaceReplies: boolean;
	shouldGenerateConversationTitle: boolean;
	/** The caller's decision; this service still never extracts from transient context. */
	suggestMemories: boolean;
	/** Whether the request carries model-only context: stdin, files, images, video or a link. */
	transientContext: boolean;
	signal?: AbortSignal;
};

type Generation = AsyncGenerator<
	Extract<ChatTurnEvent, { type: 'token' | 'status' }>,
	{ content: string; result?: GenerateChatResult },
	unknown
>;

async function* generate(turn: PreparedTurn): Generation {
	const { signal, stream } = turn;
	const request = {
		messages: turn.chatMessages,
		provider: turn.provider,
		model: turn.model,
		temperature: turn.temperature,
		executionContext: turn.executionContext,
		signal,
		...(turn.enableWebSearch ? { enableWebSearch: true } : {})
	};

	if (!stream) {
		const result = await aiRouter.generateChat('daily_chat', { ...request, stream: false });
		throwIfCancelled(signal);
		if (result.content) yield { type: 'token', content: result.content };
		return { content: result.content, result };
	}

	const iterator = await aiRouter.generateChat('daily_chat', { ...request, stream: true });
	let content = '';
	let completed = false;
	try {
		while (true) {
			const { done, value } = await nextWithCancellation(iterator, signal);
			if (done) {
				completed = true;
				return { content, result: value };
			}
			if (typeof value === 'object' && value.type === 'status') {
				yield { type: 'status', message: value.message };
				continue;
			}
			const token = typeof value === 'string' ? value : value.content || '';
			content += token;
			yield { type: 'token', content: token };
		}
	} finally {
		// A consumer that stops early (Ctrl+C, HTTP disconnect) closes the provider stream here and
		// never reaches the point where a reply is stored.
		if (!completed) closeAsyncIterator(iterator);
	}
}

function resolveModel(turn: PreparedTurn, result: GenerateChatResult | undefined) {
	const routed = aiRouter.route('daily_chat');
	const provider = result?.provider || turn.provider || routed.provider;
	const model =
		result?.model ||
		turn.model ||
		(provider === routed.provider ? routed.model : getConfig().ai.providers[provider].model);
	return { provider, model };
}

/** Conversations whose title is being made. The user may go on meanwhile, and one title is enough. */
const beingNamed = new Set<string>();

/** Names a conversation, whether or not anybody waits for it. */
async function nameConversation(turn: PreparedTurn, reply: string): Promise<string | null> {
	const { conversationId, userMessage, provider } = turn;
	if (!turn.shouldGenerateConversationTitle || beingNamed.has(conversationId)) return null;
	beingNamed.add(conversationId);
	try {
		return await generateAndPersistConversationTitle(
			conversationId,
			userMessage,
			reply,
			undefined,
			sideTaskProvider(provider)
		);
	} finally {
		beingNamed.delete(conversationId);
	}
}

/** How many known memories the extractor sees next to a message. */
const KNOWN_MEMORIES = 8;

/** Suggestions are review-first: nothing is stored or changed until the user accepts it. */
async function suggestMemories(turn: PreparedTurn): Promise<MemorySuggestion[]> {
	const { userId, userMessage, historyRecords, emotion } = turn;
	if (!turn.suggestMemories || turn.transientContext) return [];
	if (!emotion.shouldStoreMemory && !asksToRemember(userMessage)) return [];
	if (!mayHoldMemory(userMessage)) return [];
	try {
		// Looser than for a reply: a memory that is only near may be the one that has changed.
		const known = await findRelevantMemories(userId, userMessage, {
			limit: KNOWN_MEMORIES,
			threshold: 0.35
		});
		return await extractMemories(
			userMessage,
			historyRecords,
			known,
			sideTaskProvider(turn.provider)
		);
	} catch (error) {
		if (turn.signal?.aborted) throw error;
		logError('chat.memory_extraction_failed', error, {
			route: 'chat',
			operation: 'extract_memory'
		});
		return [];
	}
}

/**
 * Who is being answered right now. Whoever asks again, after a reload for example, wants the new answer, and the one before
 * must not take its place when it is done at last.
 */
const attempts = new Map<string, AbortController>();

/**
 * Generates and stores one reply. Yields `start`, the reply as it arrives, `stored`, and exactly one `done` or
 * `error`. The reply is stored only once it is complete; a cancelled turn ends without a terminal
 * event and stores nothing.
 */
export async function* runPreparedTurn(
	prepared: PreparedTurn
): AsyncGenerator<ChatTurnEvent, void, unknown> {
	const attempt = new AbortController();
	const signal = prepared.signal
		? AbortSignal.any([prepared.signal, attempt.signal])
		: attempt.signal;
	const turn: PreparedTurn = { ...prepared, signal };
	const { conversationId, userMessageId, emotion } = turn;
	const emit = createEventGuard();
	attempts.get(userMessageId)?.abort();
	attempts.set(userMessageId, attempt);

	try {
		throwIfCancelled(signal);
		yield emit({
			type: 'start',
			conversationId,
			conversationTitle: turn.conversationTitle,
			userMessageId,
			previousMessageId: turn.previousMessageId,
			emotion: {
				primaryEmotion: emotion.primaryEmotion,
				moodScore: emotion.moodScore,
				confidence: emotion.confidence
			},
			usedMemories: turn.usedMemories.map(({ id, title, type, words }) => ({
				id,
				title,
				type,
				words
			})),
			...(turn.safety ? { safety: turn.safety } : {})
		});
		throwIfCancelled(signal);

		const generation = generate(turn);
		let next = await generation.next();
		try {
			while (!next.done) {
				yield emit(next.value);
				next = await generation.next();
			}
		} finally {
			if (!next.done) closeAsyncIterator(generation);
		}
		throwIfCancelled(signal);

		const { content, result } = next.value;
		if (!content.trim()) {
			// Stored, it would be an empty bubble, and after a reroll it would have replaced a good reply.
			throw createProviderError({
				provider: resolveModel(turn, result).provider,
				category: 'provider_unavailable',
				detail: 'The answer was empty.'
			});
		}
		const { provider, model } = resolveModel(turn, result);
		// A database that has gone silent meanwhile would keep the reader waiting for ever.
		const storing = persistCompletedAssistantTurn({
			conversationId,
			content,
			provider,
			model,
			...storedTone(emotion),
			answeredMessageId: userMessageId,
			answeredContent: turn.userMessage,
			replaceReplies: turn.replaceReplies,
			signal
		});
		const assistantMessage = await withinReach(storing);
		// It stands now, and may finish: its title, and what to remember.
		if (attempts.get(userMessageId) === attempt) attempts.delete(userMessageId);

		const title = nameConversation(turn, content);
		runInBackground('conversation_title', () => title);
		runInBackground('condense_conversation', () =>
			condenseConversation(turn.userId, conversationId, sideTaskProvider(turn.provider))
		);
		yield emit({
			type: 'stored',
			conversationId,
			assistantMessageId: assistantMessage.id,
			userMessageId,
			wentOn: assistantMessage.wentOn
		});
		const [conversationTitle, pendingMemories] = await Promise.all([title, suggestMemories(turn)]);
		throwIfCancelled(signal);

		yield emit({
			type: 'done',
			conversationId,
			conversationTitle,
			assistantMessageId: assistantMessage.id,
			userMessageId,
			provider,
			model,
			isKeptLocal: turn.provider === LOCAL_PROVIDER,
			pendingMemories
		});
	} catch (error) {
		if (isChatTurnCancelled(error, signal)) return;
		const failure = classifyChatTurnError(error);
		logError('chat.turn_failed', error, {
			route: 'chat',
			operation: 'generate_reply',
			code: failure.code
		});
		if (failure.code === 'CONTEXT_TOO_LARGE') {
			// Otherwise the next message would come with just as much, and be refused as well.
			runInBackground('condense_conversation', () =>
				condenseConversation(turn.userId, turn.conversationId, sideTaskProvider(turn.provider), {
					wasTooMuch: true
				})
			);
		}
		yield emit({ type: 'error', error: failure });
	} finally {
		if (attempts.get(userMessageId) === attempt) attempts.delete(userMessageId);
	}
}
