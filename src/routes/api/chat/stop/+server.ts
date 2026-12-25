import { z } from 'zod';
import { stopReply } from '$lib/server/chat/running';
import { userRoute } from '$lib/server/http';

/** Stops a reply that is being written. Answers once it has really ended, so that what is loaded next is final. */
export const POST = userRoute(
	{
		operation: 'chat.stop',
		onlyReads: true,
		rateLimit: 'write',
		body: z.object({ replyId: z.uuid() })
	},
	async ({ user, body: { replyId } }) => {
		await stopReply(user.id, replyId);
		return new Response(null, { status: 204 });
	}
);
