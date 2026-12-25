import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { userRoute } from '$lib/server/http';
import { monthSchema, timeZoneSchema } from '$lib/server/http/schemas';
import { loadCalendar } from '$lib/server/journal/days';
import { say } from '$lib/server/messages';

/** What there is on each day of a month, without any of the words. */
export const GET = userRoute(
	{
		operation: 'journal.calendar',
		query: z.object({
			month: monthSchema,
			timeZone: timeZoneSchema
		}),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.dayNotLoaded }
	},
	async ({ user, query: { month, timeZone } }) =>
		json({ days: await loadCalendar(user.id, month, timeZone) })
);
