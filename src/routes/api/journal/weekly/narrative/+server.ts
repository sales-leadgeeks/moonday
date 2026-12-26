import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { LOCAL_PROVIDER, PROVIDER_NAMES } from '$lib/config/provider-defaults';
import { describeAiOffer } from '$lib/server/privacy';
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
		// The page names who gets the numbers, before the button is pressed: that one, and nobody in their place.
		const usual = summary.isKeptLocal ? LOCAL_PROVIDER : describeAiOffer().deeper;
		const narrative = await writeWeeklyNarrative(summary, provider ?? usual ?? undefined);
		return json({ weekStart: summary.weekStart, ...narrative });
	}
);
