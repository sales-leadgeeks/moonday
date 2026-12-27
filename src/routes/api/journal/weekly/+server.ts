import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, userRoute } from '$lib/server/http';
import { timeZoneSchema } from '$lib/server/http/schemas';
import {
	getWeeklyReflection,
	reviewWeeklyReflection,
	saveWeeklyReflection
} from '$lib/server/db/queries/reflections';
import { loadEmotionWeekSummary } from '$lib/server/journal/emotion-week';
import { buildWeeklyDraft, isDarkWeek, startOfWeek } from '$lib/server/journal/weekly';
import { loadWeeklySources } from '$lib/server/journal/weekly-sources';

/** The week is the user's, from their Monday on. */
const whereSchema = z.object({ timeZone: timeZoneSchema });

export const GET = userRoute(
	{
		operation: 'journal.week',
		query: whereSchema,
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.weeklyNotLoaded }
	},
	async ({ user, query: { timeZone } }) => {
		const weekStart = startOfWeek(new Date(), timeZone);
		const [timeline, reflection, emotionSummary] = await Promise.all([
			loadWeeklySources(user.id, weekStart, timeZone),
			getWeeklyReflection(user.id, weekStart),
			loadEmotionWeekSummary(user.id, weekStart, timeZone)
		]);
		const isDark = isDarkWeek(timeline);
		return json({
			weekStart,
			timeline: { ...timeline, isDark },
			draft: buildWeeklyDraft(timeline),
			reflection,
			// Four calm check-ins are no light week next to a note about not wanting to live. The draft says what was heavy.
			emotionSummary: isDark ? null : emotionSummary
		});
	}
);

export const POST = userRoute(
	{
		operation: 'journal.week_save',
		rateLimit: 'write',
		query: whereSchema,
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.weeklyNotCreated }
	},
	async ({ user, query: { timeZone } }) => {
		const weekStart = startOfWeek(new Date(), timeZone);
		const draft = buildWeeklyDraft(await loadWeeklySources(user.id, weekStart, timeZone));
		return json(
			{ reflection: await saveWeeklyReflection(user.id, weekStart, draft) },
			{ status: 201 }
		);
	}
);

const reviewSchema = z.discriminatedUnion('action', [
	z.object({ id: z.uuid(), action: z.literal('dismiss') }),
	z.object({
		id: z.uuid(),
		action: z.literal('correct'),
		correction: z
			.string()
			.trim()
			.min(1, { error: () => say.refusals.correctionNeeded })
			.max(1000)
	})
]);

export const PATCH = userRoute(
	{
		operation: 'journal.week_review',
		rateLimit: 'write',
		body: reviewSchema,
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.weeklyNotUpdated }
	},
	async ({ user, body }) => {
		const correction = body.action === 'correct' ? body.correction : null;
		const reflection = await reviewWeeklyReflection(user.id, body.id, correction);
		if (!reflection) throw notFound('weeklyReflection');
		return json({ reflection });
	}
);
