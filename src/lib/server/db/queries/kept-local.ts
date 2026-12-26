import { and, desc, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { LOCAL_PROVIDER } from '../../../config/provider-defaults';
import { db } from '../client';
import { conversations, messages } from '../schema';

/** Who wrote the last message of a conversation, or was chosen to answer it. To be joined laterally to `conversations`. */
export const lastAsked = () =>
	db
		.select({ provider: messages.provider })
		.from(messages)
		.where(and(eq(messages.conversationId, conversations.id), isNotNull(messages.provider)))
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
