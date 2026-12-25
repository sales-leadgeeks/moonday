import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { ApiError, apiRoute } from '$lib/server/http';
import { isLocalOnly } from '$lib/server/net/outbound';
import { previewLink } from '$lib/server/context/url-preview';

export const POST = apiRoute(
	{
		operation: 'context.preview',
		onlyReads: true,
		rateLimit: 'linkPreview',
		// `confirmed` stands for the user's explicit yes; nothing is fetched while they type.
		body: z.object({ url: z.string().trim().min(1).max(2048), confirmed: z.literal(true) })
	},
	async ({ event, body }) => {
		if (isLocalOnly()) {
			throw new ApiError(403, 'LOCAL_ONLY', say.refusals.linksStayLocal);
		}
		return json({ preview: await previewLink(body.url, event.request.signal) });
	}
);
