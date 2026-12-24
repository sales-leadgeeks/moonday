import { json } from '@sveltejs/kit';
import { userRoute } from '$lib/server/http';
import { loadDailyContinuity } from '$lib/server/continuity/load';

export const GET = userRoute(
	{
		operation: 'continuity.today',
		failure: { code: 'DAILY_CONTINUITY_UNAVAILABLE', message: 'Unable to load today’s prompt.' }
	},
	async ({ user }) => json({ continuity: await loadDailyContinuity(user.id) })
);
