import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { PROVIDER_NAMES } from '$lib/config/provider-defaults';
import { sideTaskProvider } from '$lib/server/ai/side-tasks';
import { userRoute } from '$lib/server/http';
import { timeZoneSchema } from '$lib/server/http/schemas';
import { loadEmotionWeekSummary } from '$lib/server/journal/emotion-week';
import { writeWeeklyNarrative } from '$lib/server/journal/narrative';
import { startOfWeek } from '$lib/server/journal/weekly';

export const POST = userRoute(
	{
		operation: 'journal.narrative',
		rateLimit: 'narrative',
		query: z.object({ timeZone: timeZoneSchema, provider: z.enum(PROVIDER_NAMES).optional() }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.weekNotLoaded }
	},
	async ({ user, query: { timeZone, provider } }) => {
		const summary = await loadEmotionWeekSummary(
			user.id,
			startOfWeek(new Date(), timeZone),
			timeZone
		);
		const narrative = await writeWeeklyNarrative(summary, sideTaskProvider(provider));
		return json({ weekStart: summary.weekStart, ...narrative });
	}
);
