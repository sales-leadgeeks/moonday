import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, userRoute } from '$lib/server/http';
import { deleteConversation, updateConversation } from '$lib/server/db/queries/conversations';

const paramsSchema = z.object({ id: z.uuid() });
const updateSchema = z
	.object({
		title: z.string().trim().min(1, 'Title cannot be empty').max(120, 'Title is too long'),
		memoryExtractionEnabled: z.boolean()
	})
	.partial()
	.refine((changes) => Object.values(changes).some((value) => value !== undefined), {
		message: 'Provide at least one conversation update.'
	});

export const PATCH = userRoute(
	{
		operation: 'conversations.update',
		rateLimit: 'write',
		params: paramsSchema,
		body: updateSchema,
		failure: {
			code: 'CONVERSATION_UPDATE_FAILED',
			message: 'Unable to update this conversation.'
		}
	},
	async ({ user, params, body }) => {
		const conversation = await updateConversation(user.id, params.id, body);
		if (!conversation) throw notFound('Conversation');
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
			message: 'Unable to delete this conversation.'
		}
	},
	async ({ user, params }) => {
		if (!(await deleteConversation(user.id, params.id))) throw notFound('Conversation');
		return new Response(null, { status: 204 });
	}
);
