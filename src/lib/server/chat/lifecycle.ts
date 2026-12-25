import { and, desc, eq, inArray, isNull, type SQL } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { sentAfter } from '$lib/server/db/queries/messages';
import { conversations, messages } from '$lib/server/db/schema';
import { aiRouter } from '$lib/server/ai/router';
import type { AIProviderName } from '$lib/server/ai/types';
import {
	conversationTitleFromMessage,
	conversationTitlePrompt,
	isAutomaticConversationTitle,
	normalizeGeneratedConversationTitle
} from '$lib/server/conversations/title';
import { logError } from '$lib/server/logging';

export class ChatTurnCancelled extends Error {
	constructor() {
		super('Chat turn cancelled');
		this.name = 'ChatTurnCancelled';
	}
}

export function isChatTurnCancelled(error: unknown, signal?: AbortSignal) {
	return error instanceof ChatTurnCancelled || Boolean(signal?.aborted);
}

export function throwIfCancelled(signal?: AbortSignal) {
	if (signal?.aborted) throw new ChatTurnCancelled();
}

/** Close an async iterator without allowing cleanup failures to become turn errors. */
export function closeAsyncIterator<T, R>(iterator?: AsyncGenerator<T, R, unknown>) {
	if (!iterator) return;
	try {
		const cleanup = iterator.return?.(undefined as never);
		if (cleanup) void cleanup.catch(() => undefined);
	} catch {
		// Provider cleanup is best effort. It must never create a second terminal event.
	}
}

/**
 * Race provider reads against transport cancellation. Providers receive the same
 * signal, but this boundary also protects transports when an implementation is
 * slow to settle an underlying reader.
 */
export async function nextWithCancellation<T, R>(
	iterator: AsyncGenerator<T, R, unknown>,
	signal?: AbortSignal
): Promise<IteratorResult<T, R>> {
	throwIfCancelled(signal);
	if (!signal) return iterator.next();

	let removeAbortListener: () => void = () => {};
	const cancellation = new Promise<never>((_, reject) => {
		const onAbort = () => {
			closeAsyncIterator(iterator);
			reject(new ChatTurnCancelled());
		};
		signal.addEventListener('abort', onAbort, { once: true });
		removeAbortListener = () => signal.removeEventListener('abort', onAbort);
	});

	try {
		return await Promise.race([iterator.next(), cancellation]);
	} finally {
		removeAbortListener();
	}
}

export interface RequestAbortScope {
	signal: AbortSignal;
	cancel: () => void;
	dispose: () => void;
	isCancelled: () => boolean;
}

/**
 * Binds a request's transport signal before application preparation begins.
 * The scope is transport-neutral so the same lifecycle can be used by Web and
 * non-HTTP adapters.
 */
export function createRequestAbortScope(parentSignal: AbortSignal): RequestAbortScope {
	const controller = new AbortController();
	let cancelled = false;
	let disposed = false;

	const cancel = () => {
		if (cancelled) return;
		cancelled = true;
		controller.abort();
	};
	const dispose = () => {
		if (disposed) return;
		disposed = true;
		parentSignal.removeEventListener('abort', cancel);
	};

	if (parentSignal.aborted) cancel();
	else parentSignal.addEventListener('abort', cancel, { once: true });

	return {
		signal: controller.signal,
		cancel,
		dispose,
		isCancelled: () => cancelled
	};
}

/** What a reply was for is gone, so there is nowhere to put it. */
export class ConversationChangedError extends Error {
	readonly code = 'CONVERSATION_CHANGED' as const;

	constructor() {
		super('The conversation changed while the reply was being written.');
		this.name = 'ConversationChangedError';
	}
}

export type CompletedAssistantTurnOptions = {
	conversationId: string;
	content: string;
	provider: AIProviderName;
	model: string;
	emotionLabel: string | null;
	moodScore: number | null;
	/** Normalised classifier confidence for the responded-to user message. */
	emotionConfidence?: number | null;
	/** The user message this replies to. */
	answeredMessageId: string;
	/** Its words when the reply was begun. If they were changed since, somebody else answers the new ones. */
	answeredContent?: string;
	/**
	 * The message is answered again, so a reply that does not know what it answers, and may be the old one, goes too.
	 * One that does know is replaced in any case: a message has one reply.
	 */
	replaceReplies?: boolean;
	signal?: AbortSignal;
};

/**
 * Commits a complete assistant message. Reroll replacement is part of the same
 * transaction, so a failed or cancelled completion cannot delete the previous
 * response without replacing it. A memory the user saved from a
 * replaced reply is theirs and stays.
 */
export async function persistCompletedAssistantTurn({
	conversationId,
	content,
	provider,
	model,
	emotionLabel,
	moodScore,
	emotionConfidence = null,
	answeredMessageId,
	answeredContent,
	replaceReplies = false,
	signal
}: CompletedAssistantTurnOptions) {
	return db.transaction(async (tx) => {
		throwIfCancelled(signal);

		// The conversation first, like everybody who changes one: two that lock in different orders can wait for
		// each other for ever.
		await tx
			.select({ id: conversations.id })
			.from(conversations)
			.where(eq(conversations.id, conversationId))
			.for('update');
		// The data may have been deleted or replaced by a backup while the reply was being written.
		const [answered] = await tx
			.select({ content: messages.content })
			.from(messages)
			.where(and(eq(messages.id, answeredMessageId), eq(messages.conversationId, conversationId)))
			.for('update');
		if (!answered || (answeredContent !== undefined && answered.content !== answeredContent)) {
			throw new ConversationChangedError();
		}

		const repliesThat = (isMeant?: SQL) =>
			tx
				.select({ id: messages.id, createdAt: messages.createdAt })
				.from(messages)
				.where(
					and(eq(messages.conversationId, conversationId), eq(messages.role, 'assistant'), isMeant)
				)
				.orderBy(desc(messages.createdAt), desc(messages.id));
		let replaced = await repliesThat(eq(messages.replyToId, answeredMessageId));
		if (!replaced.length && replaceReplies) {
			// Of two messages sent at once, the reply to the earlier one also comes after the later one.
			replaced = await repliesThat(
				and(isNull(messages.replyToId), sentAfter(answeredMessageId))
			).limit(1);
		}
		let place: Date | undefined;
		const [later] = await tx
			.select({ id: messages.id })
			.from(messages)
			.where(
				and(
					eq(messages.conversationId, conversationId),
					eq(messages.role, 'user'),
					sentAfter(answeredMessageId)
				)
			)
			.limit(1);
		if (replaced.length) {
			const [newest] = await tx
				.select({ id: messages.id })
				.from(messages)
				.where(eq(messages.conversationId, conversationId))
				.orderBy(desc(messages.createdAt), desc(messages.id))
				.limit(1);
			// Somebody went on meanwhile. The new reply stands where the old one stood, not after their words.
			if (newest.id !== replaced[0].id) place = replaced[0].createdAt;
			await tx.delete(messages).where(
				inArray(
					messages.id,
					replaced.map(({ id }) => id)
				)
			);
		}

		const [assistantMessage] = await tx
			.insert(messages)
			.values({
				conversationId,
				role: 'assistant',
				content,
				provider,
				model,
				emotionLabel,
				moodScore,
				emotionConfidence,
				replyToId: answeredMessageId,
				...(place ? { createdAt: place } : {})
			})
			.returning({ id: messages.id });
		throwIfCancelled(signal);

		await tx
			.update(conversations)
			.set({
				...(emotionLabel === null
					? {}
					: { lastEmotionLabel: emotionLabel, lastMoodScore: moodScore }),
				updatedAt: new Date()
			})
			.where(eq(conversations.id, conversationId));
		throwIfCancelled(signal);

		return { ...assistantMessage, wentOn: Boolean(later) };
	});
}

export async function generateAndPersistConversationTitle(
	conversationId: string,
	userMessage: string,
	assistantMessage: string,
	signal?: AbortSignal,
	provider?: AIProviderName
) {
	throwIfCancelled(signal);
	const fallbackTitle = conversationTitleFromMessage(userMessage);
	let title = fallbackTitle;

	try {
		const result = await aiRouter.generateChat('conversation_title', {
			messages: [
				{
					role: 'system',
					content:
						'You create short, accurate conversation titles. Follow the requested format exactly.'
				},
				{ role: 'user', content: conversationTitlePrompt(userMessage, assistantMessage) }
			],
			stream: false,
			temperature: 0.2,
			maxTokens: 32,
			provider,
			signal
		});
		throwIfCancelled(signal);
		title = normalizeGeneratedConversationTitle(result.content, userMessage);
	} catch (titleError) {
		if (signal?.aborted) throw titleError;
		logError('chat.title_generation_error', titleError, {
			route: 'chat',
			operation: 'generate_title'
		});
	}

	try {
		throwIfCancelled(signal);
		return await db.transaction(async (tx) => {
			const [current] = await tx
				.select({ title: conversations.title })
				.from(conversations)
				.where(eq(conversations.id, conversationId))
				.for('update');
			if (!current) return null;
			// Somebody gave it a name while this one was being thought of.
			if (!isAutomaticConversationTitle(current.title)) return current.title;
			await tx
				.update(conversations)
				.set({ title, updatedAt: new Date() })
				.where(eq(conversations.id, conversationId));
			return title;
		});
	} catch (persistError) {
		if (signal?.aborted) throw persistError;
		logError('chat.title_persist_error', persistError, {
			route: 'chat',
			operation: 'persist_title'
		});
		return null;
	}
}

export { isAutomaticConversationTitle };
