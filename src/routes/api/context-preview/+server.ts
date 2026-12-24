import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { ApiError, apiRoute } from '$lib/server/http';
import { createExecutionContext } from '$lib/server/capabilities';
import {
	InvalidPreviewUrlError,
	previewTitle,
	validatePublicHttpUrl
} from '$lib/server/context/url-preview';
import { deepRead } from '$lib/server/tools/browser';

const MAX_PREVIEW_CHARACTERS = 5000;

/** Fetches a link only after the user confirmed it; the result is returned and never stored. */
export const POST = apiRoute(
	{
		operation: 'context.preview',
		rateLimit: 'linkPreview',
		body: z.object({ url: z.string().trim().min(1).max(2048), confirmed: z.literal(true) })
	},
	async ({ body }) => {
		const unavailable = new ApiError(
			422,
			'PREVIEW_UNAVAILABLE',
			'MOONDAY could not fetch a preview for that link.'
		);
		let url: string;
		try {
			url = validatePublicHttpUrl(body.url);
		} catch (error) {
			if (!(error instanceof InvalidPreviewUrlError)) throw error;
			throw new ApiError(400, 'INVALID_PREVIEW_REQUEST', error.message);
		}

		let markdown: string;
		try {
			markdown = await deepRead(
				url,
				createExecutionContext({ capabilities: { tools: true, browser: true } })
			);
		} catch {
			// `deepRead` has logged the cause; the site's or relay's own words stay on the server.
			throw unavailable;
		}
		if (!markdown || markdown.startsWith('[System: Failed')) throw unavailable;
		return json({
			preview: {
				url,
				title: previewTitle(url, markdown),
				content: markdown.replace(/\s+/g, ' ').trim().slice(0, MAX_PREVIEW_CHARACTERS)
			}
		});
	}
);
