import { forget, keep, recallAll } from '$lib/kept';
import type { ChatMessage } from './types';

/**
 * Messages that could not be sent, so that they are still there after the page was closed. Pictures and links
 * that were shared with one are not kept, only its words.
 */
type Unsent = {
	id: string;
	conversationId: string;
	content: string;
	createdAt: string;
	doNotRemember?: boolean;
	mayHaveArrived?: boolean;
	hasLostContext?: boolean;
	/** The last message the server had before this one. */
	after: string | null;
};

const PREFIX = 'unsent/';
const nameOf = (conversationId: string, id = '') => `${PREFIX}${conversationId}/${id}`;

/** Says whether it could be kept. */
export function keepUnsent(
	conversationId: string,
	{
		id,
		content,
		createdAt,
		doNotRemember,
		mayHaveArrived,
		sharedContext,
		hasLostContext
	}: ChatMessage,
	after: string | null
): boolean {
	const message: Unsent = {
		id,
		conversationId,
		content,
		createdAt,
		doNotRemember,
		mayHaveArrived,
		hasLostContext: hasLostContext || Boolean(sharedContext?.length) || undefined,
		after
	};
	return keep(nameOf(conversationId, id), message);
}

/** The conversations that have some. */
export const conversationsWithUnsent = (): string[] => [
	...new Set(recallAll<Unsent>(PREFIX).map(({ conversationId }) => conversationId))
];

/** One message, or all of a conversation. */
export const forgetUnsent = (conversationId: string, id?: string) =>
	forget(nameOf(conversationId, id));

/**
 * The message as the server has it, if the request did arrive and only its answer got lost. The same words
 * further back were another message.
 */
export function arrived(
	saved: readonly ChatMessage[],
	content: string,
	after: string | null
): ChatMessage | undefined {
	const since = saved.slice(saved.findIndex(({ id }) => id === after) + 1);
	return since.find((message) => message.role === 'user' && message.content === content);
}

/** Puts back what an earlier visit could not send, behind what the server has. */
export function withUnsent(conversationId: string, saved: ChatMessage[]): ChatMessage[] {
	const messages = [...saved];
	for (const kept of recallAll<Unsent>(nameOf(conversationId))) {
		const { id, content, createdAt, doNotRemember, mayHaveArrived, hasLostContext, after } = kept;
		if (messages.some((message) => message.id === id)) continue;
		if (mayHaveArrived && arrived(saved, content, after)) {
			forgetUnsent(conversationId, id);
			continue;
		}
		messages.push({
			id,
			role: 'user',
			content,
			createdAt,
			unsent: true,
			...(doNotRemember ? { doNotRemember } : {}),
			...(mayHaveArrived ? { mayHaveArrived } : {}),
			...(hasLostContext ? { hasLostContext } : {})
		});
	}
	return messages;
}
