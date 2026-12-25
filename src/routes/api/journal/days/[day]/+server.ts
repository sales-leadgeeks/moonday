import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { userRoute } from '$lib/server/http';
import { dayIsPlausible, timeZoneSchema } from '$lib/server/http/schemas';
import { loadDay } from '$lib/server/journal/days';
import { say } from '$lib/server/messages';

/** Everything the user has from one day. */
export const GET = userRoute(
	{
		operation: 'journal.day',
		params: z.object({ day: z.iso.date().refine(dayIsPlausible) }),
		query: z.object({ timeZone: timeZoneSchema }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.dayNotLoaded }
	},
	async ({ user, params: { day }, query: { timeZone } }) =>
		json(await loadDay(user.id, day, timeZone))
);
