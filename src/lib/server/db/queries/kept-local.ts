import { and, desc, eq, inArray, isNotNull, isNull, or, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { LOCAL_PROVIDER } from '../../../config/provider-defaults';
import { db } from '../client';
import { conversations, messages } from '../schema';

const question = alias(messages, 'question');

/**
 * Who wrote the last message of a conversation, or was chosen to answer it. To be joined laterally to `conversations`.
 *
 * A reply counts only where its question is gone or says nothing, as in conversations of earlier versions. Otherwise the local model may
 * have stepped in for a moment, and nobody has chosen it.
 */
export const lastAsked = () =>
	db
		.select({ provider: messages.provider })
		.from(messages)
		.leftJoin(question, eq(question.id, messages.replyToId))
		.where(
			and(
				eq(messages.conversationId, conversations.id),
				isNotNull(messages.provider),
				or(eq(messages.role, 'user'), isNull(question.provider))
			)
		)
		.orderBy(desc(messages.createdAt), desc(messages.id))
		.limit(1)
		.as('last_asked');

/** Whether one of these conversations stays with the model on this machine. */
export async function isAnyKeptLocal(userId: string, ids: readonly string[]): Promise<boolean> {
	if (!ids.length) return false;
	const last = lastAsked();
	const [kept] = await db
		.select({ id: conversations.id })
		.from(conversations)
		.innerJoinLateral(last, sql`true`)
		.where(
			and(
				eq(conversations.userId, userId),
				inArray(conversations.id, [...new Set(ids)]),
				eq(last.provider, LOCAL_PROVIDER)
			)
		)
		.limit(1);
	return Boolean(kept);
}
