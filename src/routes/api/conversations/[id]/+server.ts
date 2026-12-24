import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, userRoute } from '$lib/server/http';
import { deleteConversation, updateConversation } from '$lib/server/db/queries/conversations';

const paramsSchema = z.object({ id: z.uuid() });
const updateSchema = z
	.object({
		title: z
			.string()
			.trim()
			.min(1, { error: () => say.refusals.titleEmpty })
			.max(120, { error: () => say.refusals.conversationTitleTooLong }),
		memoryExtractionEnabled: z.boolean()
	})
	.partial()
	.refine((changes) => Object.values(changes).some((value) => value !== undefined), {
		error: () => say.refusals.nothingToUpdate
	});

export const PATCH = userRoute(
	{
		operation: 'conversations.update',
		rateLimit: 'write',
		params: paramsSchema,
		body: updateSchema,
		failure: {
			code: 'CONVERSATION_UPDATE_FAILED',
			message: () => say.refusals.conversationNotUpdated
		}
	},
	async ({ user, params, body }) => {
		const conversation = await updateConversation(user.id, params.id, body);
		if (!conversation) throw notFound('conversation');
		return json({ conversation });
	}
);

export const DELETE = userRoute(
	{
		operation: 'conversations.delete',
		rateLimit: 'write',
		params: paramsSchema,
		failure: {
			code: 'CONVERSATION_DELETE_FAILED',
			message: () => say.refusals.conversationNotDeleted
		}
	},
	async ({ user, params }) => {
		if (!(await deleteConversation(user.id, params.id))) throw notFound('conversation');
		return new Response(null, { status: 204 });
	}
);
