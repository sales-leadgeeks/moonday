import { and, desc, eq, isNotNull } from 'drizzle-orm';
import { LOCAL_PROVIDER } from '../../config/provider-defaults';
import type { AIProviderName } from '../ai/types';
import { getConfig } from '../config';
import { db } from '../db';
import { conversations, messages } from '../db/schema';

/**
 * Who was chosen to answer in a conversation, or `undefined` to leave it to the router. The choice is kept in one browser, and
 * another device, or the terminal, knows nothing of it. So a conversation that the model on this machine answered last stays with
 * it until somebody chooses otherwise: whoever answers reads what was said before as well.
 */
export async function chosenFor(
	userId: string,
	conversationId: string | undefined,
	chosen: AIProviderName | undefined
): Promise<AIProviderName | undefined> {
	if (chosen || !conversationId || !getConfig().ai.providers[LOCAL_PROVIDER].enabled) return chosen;
	const [last] = await db
		.select({ provider: messages.provider })
		.from(messages)
		.innerJoin(conversations, eq(messages.conversationId, conversations.id))
		.where(
			and(
				eq(conversations.userId, userId),
				eq(conversations.id, conversationId),
				eq(messages.role, 'assistant'),
				isNotNull(messages.provider)
			)
		)
		.orderBy(desc(messages.createdAt), desc(messages.id))
		.limit(1);
	return last?.provider === LOCAL_PROVIDER ? LOCAL_PROVIDER : undefined;
}
