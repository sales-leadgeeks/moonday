import { db } from '../client';
import { conversations, messages } from '../schema';
import { alias } from 'drizzle-orm/pg-core';
import { and, asc, desc, eq, gt, gte, isNotNull, lt, lte, or } from 'drizzle-orm';

export interface CreateMessageInput {
	conversationId: string;
	role: string; // 'user' | 'assistant' | 'system'
	content: string;
	provider?: string;
	model?: string;
	emotionLabel?: string;
	moodScore?: number;
	emotionConfidence?: number | null;
}

export async function createMessage(input: CreateMessageInput) {
	const [result] = await db
		.insert(messages)
		.values({
			conversationId: input.conversationId,
			role: input.role,
			content: input.content,
			provider: input.provider,
			model: input.model,
			emotionLabel: input.emotionLabel,
			moodScore: input.moodScore,
			emotionConfidence: input.emotionConfidence
		})
		.returning();
	return result;
}

export async function getMessagesByConversationId(conversationId: string) {
	return db
		.select()
		.from(messages)
		.where(eq(messages.conversationId, conversationId))
		.orderBy(asc(messages.createdAt));
}

export async function updateMessageEmotion(
	id: string,
	emotionLabel: string,
	moodScore: number,
	emotionConfidence?: number | null
) {
	const [result] = await db
		.update(messages)
		.set({
			emotionLabel,
			moodScore,
			...(emotionConfidence !== undefined ? { emotionConfidence } : {})
		})
		.where(eq(messages.id, id))
		.returning();
	return result || null;
}

/**
 * Matches messages sent after the given one. The comparison stays inside the database: its times are
 * finer than a JavaScript date, so a message compared with its own rounded time would count as later
 * than itself.
 */
export function sentAfter(messageId: string) {
	const anchor = alias(messages, 'anchor');
	return gt(
		messages.createdAt,
		db.select({ createdAt: anchor.createdAt }).from(anchor).where(eq(anchor.id, messageId))
	);
}

export const MESSAGE_PAGE_SIZE = 40;

export interface MessagePageCursor {
	/** The earliest message already loaded; the page ends just before it. */
	beforeId?: string;
	/** Used when there is no message to anchor on. */
	before?: Date;
	limit?: number;
}

/** Everything that sorts before the anchor message, by time and then by ID. */
function sortsBefore(messageId: string) {
	const anchor = alias(messages, 'anchor');
	const anchorTime = db
		.select({ createdAt: anchor.createdAt })
		.from(anchor)
		.where(eq(anchor.id, messageId));
	return or(
		lt(messages.createdAt, anchorTime),
		and(eq(messages.createdAt, anchorTime), lt(messages.id, messageId))
	);
}

/** One page of a conversation, oldest first, and whether earlier messages exist. */
export async function getMessagePage(conversationId: string, cursor: MessagePageCursor = {}) {
	const { before, beforeId, limit = MESSAGE_PAGE_SIZE } = cursor;
	const rows = await db
		.select()
		.from(messages)
		.where(
			and(
				eq(messages.conversationId, conversationId),
				beforeId ? sortsBefore(beforeId) : before && lt(messages.createdAt, before)
			)
		)
		.orderBy(desc(messages.createdAt), desc(messages.id))
		.limit(limit + 1);
	return { messages: rows.slice(0, limit).reverse(), hasMore: rows.length > limit };
}

/** Every message of the user's conversations in `[start, end]`, oldest first. */
export async function getUserMessagesInRange(userId: string, start: Date, end: Date) {
	return db
		.select({ role: messages.role, content: messages.content })
		.from(messages)
		.innerJoin(conversations, eq(messages.conversationId, conversations.id))
		.where(
			and(
				eq(conversations.userId, userId),
				gte(messages.createdAt, start),
				lte(messages.createdAt, end)
			)
		)
		.orderBy(asc(messages.createdAt));
}

/**
 * Emotion tone of the user's own messages in `[start, end)`, oldest first.
 * Only labelled `role = 'user'` rows; message content is never selected.
 */
export async function getUserMessageEmotionsInRange(userId: string, start: Date, end: Date) {
	const rows = await db
		.select({
			createdAt: messages.createdAt,
			emotionLabel: messages.emotionLabel,
			moodScore: messages.moodScore
		})
		.from(messages)
		.innerJoin(conversations, eq(messages.conversationId, conversations.id))
		.where(
			and(
				eq(conversations.userId, userId),
				eq(messages.role, 'user'),
				isNotNull(messages.emotionLabel),
				gte(messages.createdAt, start),
				lt(messages.createdAt, end)
			)
		)
		.orderBy(asc(messages.createdAt));
	return rows.flatMap((row) =>
		row.emotionLabel === null ? [] : [{ ...row, emotionLabel: row.emotionLabel }]
	);
}
