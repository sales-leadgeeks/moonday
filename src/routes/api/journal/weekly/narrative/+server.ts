import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { userRoute } from '$lib/server/http';
import { loadEmotionWeekSummary } from '$lib/server/journal/emotion-week';
import { writeWeeklyNarrative } from '$lib/server/journal/narrative';
import { startOfWeek } from '$lib/server/journal/weekly';

export const POST = userRoute(
	{
		operation: 'journal.narrative',
		rateLimit: 'narrative',
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.weekNotLoaded }
	},
	async ({ user }) => {
		const summary = await loadEmotionWeekSummary(user.id, startOfWeek());
		return json({ weekStart: summary.weekStart, ...(await writeWeeklyNarrative(summary)) });
	}
);
