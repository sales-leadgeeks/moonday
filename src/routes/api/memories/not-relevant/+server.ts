import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, userRoute } from '$lib/server/http';
import { markMemoryNotRelevant } from '$lib/server/db/queries/memories';

/** The user says that a memory did not belong in a conversation. */
export const POST = userRoute(
	{
		operation: 'memories.not_relevant',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.notNoted }
	},
	async ({ user, body }) => {
		if (!(await markMemoryNotRelevant(user.id, body.id))) throw notFound('memory');
		return json({ success: true });
	}
);
