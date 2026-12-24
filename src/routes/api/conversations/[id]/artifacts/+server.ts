import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, userRoute } from '$lib/server/http';
import { extractActionItems } from '$lib/server/conversations/action-items';
import { refreshConversationSummary } from '$lib/server/conversations/summary';
import { getConversation } from '$lib/server/db/queries/conversations';
import { getMessagesByConversationId } from '$lib/server/db/queries/messages';

export const POST = userRoute(
	{
		operation: 'conversations.recap',
		rateLimit: 'write',
		params: z.object({ id: z.uuid() }),
		failure: { code: 'ARTIFACTS_UNAVAILABLE', message: 'Unable to create a conversation recap.' }
	},
	async ({ user, params: { id } }) => {
		const conversation = await getConversation(user.id, id);
		if (!conversation) throw notFound('Conversation');

		const refreshed = await refreshConversationSummary(user.id, id);
		const messages = await getMessagesByConversationId(user.id, id);
		return json({
			summary: refreshed?.summary || conversation.summary || 'No recap is available yet.',
			actionItems: extractActionItems(messages)
		});
	}
);
