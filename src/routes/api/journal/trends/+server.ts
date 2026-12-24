import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { userRoute } from '$lib/server/http';
import { getMoodLogsByUserId } from '$lib/server/db/queries/mood';

const TREND_LIMIT = 200;

export const GET = userRoute(
	{
		operation: 'journal.trends',
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.trendsNotLoaded }
	},
	// Oldest first, the order a timeline is drawn in.
	async ({ user }) => json((await getMoodLogsByUserId(user.id, TREND_LIMIT)).reverse())
);
