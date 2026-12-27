import { db } from '../client';
import type { MoondayDatabase } from '../connect';
import { conversations, messages } from '../schema';
import { alias, type AnyPgColumn } from 'drizzle-orm/pg-core';
import { and, asc, desc, eq, exists, gt, gte, isNotNull, lt, lte, not, or, sql } from 'drizzle-orm';

/**
 * When the next message of a conversation was written: now, or right after the last one if the clock says otherwise. A clock
 * that was wrong and is set back would put what is said now before what was said earlier, for good.
 */
export async function nextMoment(
	conversationId: string,
	database: Pick<MoondayDatabase, 'select'> = db
): Promise<Date | undefined> {
	const [last] = await database
		.select({ createdAt: messages.createdAt })
		.from(messages)
		.where(eq(messages.conversationId, conversationId))
		.orderBy(desc(messages.createdAt))
		.limit(1);
	return last && last.createdAt >= new Date() ? new Date(last.createdAt.getTime() + 1) : undefined;
}

export interface CreateMessageInput {
	conversationId: string;
	role: string; // 'user' | 'assistant'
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

/** A conversation the user owns; for anybody else's ID nothing matches. */
const inOwnConversation = (userId: string, conversationId: string) =>
	and(
		eq(messages.conversationId, conversationId),
		exists(
			db
				.select({ id: conversations.id })
				.from(conversations)
				.where(and(eq(conversations.id, conversationId), eq(conversations.userId, userId)))
		)
	);

export async function getMessagesByConversationId(userId: string, conversationId: string) {
	return db
		.select()
		.from(messages)
		.where(inOwnConversation(userId, conversationId))
		.orderBy(asc(messages.createdAt), asc(messages.id));
}

/**
 * Leaves out what a branch copied from another conversation. Whoever counts what was said on a day would otherwise count it
 * twice. A copy is older than its conversation, and what it was copied from is there in an older one; once that is deleted, the
 * copy is all there is. Needs `conversations` in the query.
 */
export function isNoCopy() {
	const original = alias(messages, 'original');
	const source = alias(conversations, 'source');
	// Copies come from here, where times are less fine than in the database.
	const moment = (column: AnyPgColumn) => sql`date_trunc('milliseconds', ${column})`;
	return or(
		gte(messages.createdAt, conversations.createdAt),
		not(
			exists(
				db
					.select({ one: sql`1` })
					.from(source)
					.innerJoin(original, eq(original.conversationId, source.id))
					.where(
						and(
							eq(source.userId, conversations.userId),
							lt(source.createdAt, conversations.createdAt),
							eq(original.role, messages.role),
							// The same moment as below, put so that the index can be used.
							sql`${original.createdAt} between ${messages.createdAt} - interval '1 millisecond' and ${messages.createdAt} + interval '1 millisecond'`,
							eq(moment(original.createdAt), moment(messages.createdAt))
						)
					)
			)
		)
	);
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

/** Everything that sorts before the anchor, a message of the same conversation, by time and then by ID. */
function sortsBefore(conversationId: string, messageId: string) {
	const anchor = alias(messages, 'anchor');
	const anchorTime = db
		.select({ createdAt: anchor.createdAt })
		.from(anchor)
		.where(and(eq(anchor.id, messageId), eq(anchor.conversationId, conversationId)));
	return or(
		lt(messages.createdAt, anchorTime),
		and(eq(messages.createdAt, anchorTime), lt(messages.id, messageId))
	);
}

/**
 * The newest `limit` messages after one of them, oldest first; without one, of the whole conversation. The
 * end can be fixed too, so that a message from another tab does not slip in. The caller has checked whose
 * conversation it is.
 */
export async function getMessagesSince(
	conversationId: string,
	afterId: string | null,
	limit: number,
	{ throughId, from = 'newest' }: { throughId?: string; from?: 'newest' | 'oldest' } = {}
) {
	const direction = from === 'newest' ? desc : asc;
	const rows = await db
		.select()
		.from(messages)
		.where(
			and(
				eq(messages.conversationId, conversationId),
				afterId
					? not(or(eq(messages.id, afterId), sortsBefore(conversationId, afterId))!)
					: undefined,
				throughId
					? or(eq(messages.id, throughId), sortsBefore(conversationId, throughId))
					: undefined
			)
		)
		.orderBy(direction(messages.createdAt), direction(messages.id))
		.limit(limit);
	return from === 'newest' ? rows.reverse() : rows;
}

/** One page of a conversation, oldest first, and whether earlier messages exist. */
export async function getMessagePage(
	userId: string,
	conversationId: string,
	cursor: MessagePageCursor = {}
) {
	const { before, beforeId, limit = MESSAGE_PAGE_SIZE } = cursor;
	const rows = await db
		.select()
		.from(messages)
		.where(
			and(
				inOwnConversation(userId, conversationId),
				beforeId ? sortsBefore(conversationId, beforeId) : before && lt(messages.createdAt, before)
			)
		)
		.orderBy(desc(messages.createdAt), desc(messages.id))
		.limit(limit + 1);
	return { messages: rows.slice(0, limit).reverse(), hasMore: rows.length > limit };
}

/** How many messages go before one that is opened on its own, so that it can be understood. */
const LEAD_IN = 10;

/**
 * One page that begins at a message, oldest first: with a little of what came before it when it is opened from
 * a search, and without the message itself when a reader goes on from there. `null` when the conversation has
 * no such message.
 */
export async function getMessagesFrom(
	userId: string,
	conversationId: string,
	messageId: string,
	{ goOn = false, limit = MESSAGE_PAGE_SIZE }: { goOn?: boolean; limit?: number } = {}
) {
	const own = inOwnConversation(userId, conversationId);
	const [target] = await db
		.select()
		.from(messages)
		.where(and(own, eq(messages.id, messageId)))
		.limit(1);
	if (!target) return null;
	const [before, after] = await Promise.all([
		goOn
			? []
			: db
					.select()
					.from(messages)
					.where(and(own, sortsBefore(conversationId, messageId)))
					.orderBy(desc(messages.createdAt), desc(messages.id))
					.limit(LEAD_IN + 1),
		getMessagesSince(conversationId, messageId, limit + 1, { from: 'oldest' })
	]);
	return {
		messages: [
			...before.slice(0, LEAD_IN).reverse(),
			...(goOn ? [] : [target]),
			...after.slice(0, limit)
		],
		hasMore: goOn || before.length > LEAD_IN,
		hasNewer: after.length > limit
	};
}

/** What the user has written since then, in all conversations, the newest first. */
export async function getOwnWordsSince(userId: string, start: Date, limit: number) {
	return db
		.select({ id: messages.id, role: messages.role, content: messages.content })
		.from(messages)
		.innerJoin(conversations, eq(messages.conversationId, conversations.id))
		.where(
			and(
				eq(conversations.userId, userId),
				eq(messages.role, 'user'),
				isNoCopy(),
				gte(messages.createdAt, start)
			)
		)
		.orderBy(desc(messages.createdAt))
		.limit(limit);
}

/** Every message of the user's conversations in `[start, end]`, oldest first. */
export async function getUserMessagesInRange(userId: string, start: Date, end: Date) {
	return db
		.select({
			id: messages.id,
			conversationId: messages.conversationId,
			role: messages.role,
			content: messages.content
		})
		.from(messages)
		.innerJoin(conversations, eq(messages.conversationId, conversations.id))
		.where(
			and(
				eq(conversations.userId, userId),
				isNoCopy(),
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
			conversationId: messages.conversationId,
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
				isNoCopy(),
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
