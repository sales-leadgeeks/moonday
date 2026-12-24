import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { apiRoute } from '$lib/server/http';
import { previewLink } from '$lib/server/context/url-preview';

export const POST = apiRoute(
	{
		operation: 'context.preview',
		rateLimit: 'linkPreview',
		// `confirmed` stands for the user's explicit yes; nothing is fetched while they type.
		body: z.object({ url: z.string().trim().min(1).max(2048), confirmed: z.literal(true) })
	},
	async ({ event, body }) => json({ preview: await previewLink(body.url, event.request.signal) })
);
