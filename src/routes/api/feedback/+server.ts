import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, userRoute } from '$lib/server/http';
import { deleteResponseFeedback, upsertResponseFeedback } from '$lib/server/db/queries/feedback';
import { RESPONSE_FEEDBACK_TYPES } from '$lib/types/feedback';

const messageSchema = z.object({ messageId: z.uuid() });

export const POST = userRoute(
	{
		operation: 'feedback.save',
		rateLimit: 'write',
		body: messageSchema.extend({ feedbackType: z.enum(RESPONSE_FEEDBACK_TYPES) }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.feedbackNotSaved }
	},
	async ({ user, body }) => {
		const feedback = await upsertResponseFeedback({ userId: user.id, ...body });
		if (!feedback) throw notFound('response');
		return json({ feedback });
	}
);

export const DELETE = userRoute(
	{
		operation: 'feedback.clear',
		rateLimit: 'write',
		body: messageSchema,
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.feedbackNotCleared }
	},
	async ({ user, body }) => {
		if (!(await deleteResponseFeedback(user.id, body.messageId))) throw notFound('feedback');
		return new Response(null, { status: 204 });
	}
);
