import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { timeZoneSchema, userRoute } from '$lib/server/http';
import { loadDailyContinuity } from '$lib/server/continuity/load';

export const GET = userRoute(
	{
		operation: 'continuity.today',
		query: z.object({ timeZone: timeZoneSchema }),
		failure: { code: 'DAILY_CONTINUITY_UNAVAILABLE', message: () => say.refusals.todayNotLoaded }
	},
	async ({ user, query: { timeZone } }) =>
		json({ continuity: await loadDailyContinuity(user.id, timeZone) })
);
