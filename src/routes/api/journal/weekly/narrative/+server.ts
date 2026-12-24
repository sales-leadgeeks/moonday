import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { userRoute } from '$lib/server/http';
import { timeZoneSchema } from '$lib/server/http/schemas';
import { loadEmotionWeekSummary } from '$lib/server/journal/emotion-week';
import { writeWeeklyNarrative } from '$lib/server/journal/narrative';
import { startOfWeek } from '$lib/server/journal/weekly';

export const POST = userRoute(
	{
		operation: 'journal.narrative',
		rateLimit: 'narrative',
		query: z.object({ timeZone: timeZoneSchema }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.weekNotLoaded }
	},
	async ({ user, query: { timeZone } }) => {
		const summary = await loadEmotionWeekSummary(
			user.id,
			startOfWeek(new Date(), timeZone),
			timeZone
		);
		return json({ weekStart: summary.weekStart, ...(await writeWeeklyNarrative(summary)) });
	}
);
