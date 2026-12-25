import { supportCardCopy } from '../lib/safety/copy';
import { detectCrisisSignals } from '../lib/safety/crisis';
import type { Support } from '../lib/safety/support';
import { db } from '$lib/server/db';
import { closeDatabase } from '$lib/server/db/client';
import { promiseWithTimeout } from '$lib/server/ai/timeout';
import { getPreferences } from '$lib/server/db/queries/profiles';
import { conversations } from '$lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';
import { runChatTurn, type ChatTurnEvent, type ChatTurnOptions } from '$lib/server/chat/turn';
import { CliError, redactSensitiveText, safeErrorMessage, toCliError } from './errors';
import { registerCleanup } from './lifecycle';
import { chosenPerson, whoIsHere } from './person';
import { findByRef, shortIds } from './refs';
import { forTerminal } from './terminal';

// Closing the database lets the process exit after the command finishes.
registerCleanup(() => closeDatabase());

/**
 * Terminal-side helpers that bind the chat turn service to stdout and to the
 * shared conversation store. Conversations created here are the same records
 * the web client lists and continues.
 */

/**
 * The support card for a terminal: the same words as in the browser, for whoever it is about, in the language they
 * wrote. On stderr, so that stdout stays the reply alone. Never diagnostic.
 */
export function supportLines({ category, language }: Support, number: string | null = null) {
	const { title, steps, links, about } = supportCardCopy(category, language, number);
	const reachable = links.filter(({ href }) => !href.startsWith('/'));
	return [
		title,
		...steps.map((step) => `  - ${step}`),
		...reachable.map(({ href, label }) => `  - ${href.startsWith('tel:') ? label : href}`),
		...(about ? [`  (${about})`] : [])
	].join('\n');
}

/** The number somebody has set. A database that does not answer must not keep the card from showing. */
async function ownEmergencyNumber(userId: string | undefined): Promise<string | null> {
	try {
		return await promiseWithTimeout(
			(async () => {
				const id = userId ?? (await whoIsHere()).id;
				return (await getPreferences(id)).localEmergencyNumber || null;
			})(),
			1_000,
			'The profile did not load in time.'
		);
	} catch {
		return null;
	}
}

/** Prints it when what somebody wrote may be about danger; says whether it did. */
export async function showSupportFor(text: string, userId?: string): Promise<boolean> {
	const signal = detectCrisisSignals(text);
	if (signal) console.error(supportLines(signal, await ownEmergencyNumber(userId)));
	return signal !== null;
}

export type TurnOutcome = {
	ok: boolean;
	cancelled: boolean;
	conversationId?: string;
};

function abortError(): Error {
	return new DOMException('The operation was aborted', 'AbortError');
}

function isAbort(error: unknown): boolean {
	return (
		(error instanceof DOMException && error.name === 'AbortError') ||
		(error instanceof Error && error.name === 'AbortError')
	);
}

function nextWithAbort(
	turn: AsyncGenerator<ChatTurnEvent>,
	signal: AbortSignal
): Promise<IteratorResult<ChatTurnEvent>> {
	if (signal.aborted) return Promise.reject(abortError());

	return new Promise((resolve, reject) => {
		let settled = false;
		const cleanup = () => signal.removeEventListener('abort', onAbort);
		const onAbort = () => {
			if (settled) return;
			settled = true;
			cleanup();
			reject(abortError());
		};

		signal.addEventListener('abort', onAbort, { once: true });
		turn.next().then(
			(result) => {
				if (settled) return;
				settled = true;
				cleanup();
				resolve(result);
			},
			(error) => {
				if (settled) return;
				settled = true;
				cleanup();
				reject(error);
			}
		);
	});
}

/**
 * Streams one chat turn to stdout. stdout carries only the assistant response,
 * so one-shot output stays composable (`moonday "q" | less`); diagnostics,
 * and status go to stderr.
 *
 * On abort (Ctrl+C) the turn generator is cancelled, which propagates into the
 * provider stream. Nothing partial is persisted, matching web semantics.
 */
export async function runTurnToStdout(
	options: ChatTurnOptions,
	io: { debug?: boolean; signal?: AbortSignal } = {}
): Promise<TurnOutcome> {
	const signal = io.signal || options.signal;
	// Before anything that can fail.
	const isShown = await showSupportFor(options.message, options.userId);
	const turn = runChatTurn({
		...options,
		userId: options.userId ?? chosenPerson()?.id,
		// Suggestions wait for somebody to look at them, and there is nowhere to do that here.
		enableMemoryExtraction: false,
		signal
	});
	let conversationId: string | undefined;
	let wroteTokens = false;
	let failed = false;
	let terminal: 'done' | 'error' | undefined;

	const next = () => (signal ? nextWithAbort(turn, signal) : turn.next());

	try {
		while (true) {
			const { done, value: event } = (await next()) as IteratorResult<ChatTurnEvent>;
			if (done) {
				// The generator can finish quietly when the signal wins a race with
				// post-stream bookkeeping. Preserve Ctrl+C's cancellation result even
				// when no pending next() call observes the abort directly.
				if (signal?.aborted) {
					if (wroteTokens) process.stdout.write('\n');
					return { ok: false, cancelled: true, conversationId };
				}
				break;
			}

			switch (event.type) {
				case 'start':
					conversationId = event.conversationId;
					// Only the AI service noticed.
					if (event.safety && !isShown) {
						console.error(supportLines(event.safety, await ownEmergencyNumber(options.userId)));
					}
					if (io.debug) {
						console.error(`[debug] conversation ${redactSensitiveText(event.conversationId)}`);
						if (event.usedMemories.length) {
							console.error(
								`[debug] recalled memories: ${event.usedMemories
									.map(({ title }) => forTerminal(redactSensitiveText(title)))
									.join(', ')}`
							);
						}
					}
					break;
				case 'token':
					process.stdout.write(forTerminal(event.content));
					wroteTokens = true;
					break;
				case 'status':
					if (io.debug) console.error(`[status] ${redactSensitiveText(event.message)}`);
					break;
				case 'stored':
					// The prompt comes back now. In debug mode, who answered follows with `done`.
					conversationId = event.conversationId;
					if (wroteTokens) process.stdout.write('\n');
					if (!io.debug) terminal = 'done';
					break;
				case 'done':
					terminal = 'done';
					if (io.debug) {
						console.error(
							`[debug] provider=${redactSensitiveText(event.provider)} model=${redactSensitiveText(event.model)}`
						);
					}
					break;
				case 'error':
					terminal = 'error';
					failed = true;
					if (wroteTokens) process.stdout.write('\n');
					console.error(`Error: ${safeErrorMessage(event.error.message, 'The chat turn failed.')}`);
					if (io.debug && event.error.detail) {
						console.error(`[debug] ${redactSensitiveText(event.error.detail)}`);
					}
					break;
			}
			if (terminal) break;
		}
	} catch (error) {
		if (isAbort(error)) {
			// Best-effort cleanup: the turn generator may be suspended inside a
			// provider read that only settles on network timeout, so don't block
			// the prompt on it. Nothing partial is persisted either way.
			void turn.return(undefined).catch(() => undefined);
			if (wroteTokens) process.stdout.write('\n');
			return { ok: false, cancelled: true, conversationId };
		}
		throw toCliError(error);
	}

	if (!terminal) {
		console.error('Error: Chat turn ended before completion. Please try again.');
		return { ok: false, cancelled: false, conversationId };
	}

	return { ok: !failed, cancelled: false, conversationId };
}

export type ConversationSummary = typeof conversations.$inferSelect;

async function listConversations(limit?: number): Promise<ConversationSummary[]> {
	const user = await whoIsHere();
	const query = db
		.select()
		.from(conversations)
		.where(eq(conversations.userId, user.id))
		.orderBy(desc(conversations.updatedAt), desc(conversations.createdAt), desc(conversations.id));
	return limit === undefined ? query : query.limit(limit);
}

export async function listRecentConversations(limit = 20): Promise<ConversationSummary[]> {
	return listConversations(limit);
}

async function listAllConversations(): Promise<ConversationSummary[]> {
	return listConversations();
}

/**
 * Resolves a conversation from a user-scoped set of rows. Prefix matching is
 * deliberately done against every conversation, not only the history display
 * window, so an older colliding id can never be guessed.
 */
export function resolveConversationFromRows(
	rows: ConversationSummary[],
	ref?: string
): ConversationSummary {
	if (ref?.trim()) {
		return findByRef(rows, ref, { thing: 'Conversation', listedBy: 'moonday history' });
	}
	if (!rows[0]) throw new CliError('No conversations yet. Start one with: moonday');
	return rows[0];
}

export async function resolveConversation(ref?: string): Promise<ConversationSummary> {
	const rows = ref?.trim() ? await listAllConversations() : await listRecentConversations();
	return resolveConversationFromRows(rows, ref);
}

export function formatRelativeTime(date: Date, now = new Date()): string {
	const diffMs = now.getTime() - date.getTime();
	const minutes = Math.floor(diffMs / 60000);
	if (minutes < 1) return 'just now';
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours}h ago`;
	if (hours < 48) return 'yesterday';
	const days = Math.floor(hours / 24);
	if (days < 7) return `${days}d ago`;
	const sameYear = date.getFullYear() === now.getFullYear();
	return date.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		...(sameYear ? {} : { year: 'numeric' })
	});
}

export function formatConversationHistory(rows: ConversationSummary[]): string {
	if (rows.length === 0) {
		return 'No conversations yet.';
	}
	const ids = shortIds(rows.map(({ id }) => id));
	const idWidth = Math.max(8, ...ids.map((id) => id.length));
	const lines = rows.map((row, index) => {
		const id = ids[index];
		const updated = formatRelativeTime(row.updatedAt).padEnd(14);
		const title = redactSensitiveText(
			forTerminal(row.title || '(untitled)').replace(/\s+/g, ' ')
		).slice(0, 60);
		return `${id}  ${updated}  ${title}`;
	});
	return [`${'ID'.padEnd(idWidth)}  ${'Updated'.padEnd(14)}  Title`, ...lines].join('\n');
}
