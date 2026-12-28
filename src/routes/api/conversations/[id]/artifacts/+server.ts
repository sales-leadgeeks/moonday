import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { PROVIDER_NAMES } from '$lib/config/provider-defaults';
import { sideTaskProvider } from '$lib/server/ai/side-tasks';
import { notFound, userRoute } from '$lib/server/http';
import { extractActionItems } from '$lib/server/conversations/action-items';
import { chosenFor } from '$lib/server/chat/who-answers';
import { recapConversation } from '$lib/server/conversations/summary';
import { getConversation } from '$lib/server/db/queries/conversations';
import { getMessagesByConversationId } from '$lib/server/db/queries/messages';

export const POST = userRoute(
	{
		operation: 'conversations.recap',
		onlyReads: true,
		rateLimit: 'recap',
		params: z.object({ id: z.uuid() }),
		query: z.object({
			provider: z.enum(PROVIDER_NAMES).optional(),
			isChosenHere: z.stringbool().default(false)
		}),
		failure: { code: 'ARTIFACTS_UNAVAILABLE', message: () => say.refusals.recapFailed }
	},
	async ({ user, params: { id }, query: { provider, isChosenHere }, event }) => {
		const conversation = await getConversation(user.id, id);
		if (!conversation) throw notFound('conversation');

		const messages = await getMessagesByConversationId(user.id, id);
		return json({
			summary:
				(await recapConversation(conversation, {
					signal: event.request.signal,
					provider: sideTaskProvider(await chosenFor(user.id, id, provider, isChosenHere))
				})) ?? say.written.nothingToSumUp,
			actionItems: await extractActionItems(messages)
		});
	}
);
