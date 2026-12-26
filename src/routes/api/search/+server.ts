import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { userRoute } from '$lib/server/http';
import { say } from '$lib/server/messages';
import { searchEverything } from '$lib/server/search/search';
import { MAX_QUERY_LENGTH, MIN_QUERY_LENGTH } from '$lib/types/search';

/** A POST, so that what somebody looks for is in no address, history or log. Nothing is changed. */
export const POST = userRoute(
	{
		operation: 'search.everything',
		rateLimit: 'search',
		onlyReads: true,
		body: z.object({
			query: z.string().trim().min(MIN_QUERY_LENGTH).max(MAX_QUERY_LENGTH),
			after: z
				.object({ page: z.int().min(1).max(100_000), message: z.uuid().nullable() })
				.optional()
		}),
		failure: { code: 'SEARCH_FAILED', message: () => say.refusals.searchFailed }
	},
	async ({ user, body: { query, after }, event }) =>
		json(await searchEverything(user.id, query, { after, signal: event.request.signal }))
);
