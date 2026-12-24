import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { PROVIDER_NAMES } from '$lib/config/provider-defaults';
import { sideTaskProvider } from '$lib/server/ai/side-tasks';
import { notFound, userRoute } from '$lib/server/http';
import { extractActionItems } from '$lib/server/conversations/action-items';
import { recapConversation } from '$lib/server/conversations/summary';
import { getConversation } from '$lib/server/db/queries/conversations';
import { getMessagesByConversationId } from '$lib/server/db/queries/messages';

export const POST = userRoute(
	{
		operation: 'conversations.recap',
		rateLimit: 'recap',
		params: z.object({ id: z.uuid() }),
		query: z.object({ provider: z.enum(PROVIDER_NAMES).optional() }),
		failure: { code: 'ARTIFACTS_UNAVAILABLE', message: 'Unable to create a conversation recap.' }
	},
	async ({ user, params: { id }, query: { provider }, event }) => {
		const conversation = await getConversation(user.id, id);
		if (!conversation) throw notFound('Conversation');

		const messages = await getMessagesByConversationId(user.id, id);
		return json({
			summary:
				(await recapConversation(conversation, {
					signal: event.request.signal,
					provider: sideTaskProvider(provider)
				})) ?? 'There is nothing to sum up yet.',
			actionItems: extractActionItems(messages)
		});
	}
);
