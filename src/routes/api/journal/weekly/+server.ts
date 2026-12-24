import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, userRoute } from '$lib/server/http';
import {
	getWeeklyReflection,
	reviewWeeklyReflection,
	saveWeeklyReflection
} from '$lib/server/db/queries/reflections';
import { loadEmotionWeekSummary } from '$lib/server/journal/emotion-week';
import { buildWeeklyDraft, startOfWeek } from '$lib/server/journal/weekly';
import { loadWeeklySources } from '$lib/server/journal/weekly-sources';

export const GET = userRoute(
	{
		operation: 'journal.week',
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.weeklyNotLoaded }
	},
	async ({ user }) => {
		const weekStart = startOfWeek();
		const [timeline, reflection, emotionSummary] = await Promise.all([
			loadWeeklySources(user.id, weekStart),
			getWeeklyReflection(user.id, weekStart),
			loadEmotionWeekSummary(user.id, weekStart)
		]);
		return json({
			weekStart,
			timeline,
			draft: buildWeeklyDraft(timeline),
			reflection,
			emotionSummary
		});
	}
);

export const POST = userRoute(
	{
		operation: 'journal.week_save',
		rateLimit: 'write',
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.weeklyNotCreated }
	},
	async ({ user }) => {
		const weekStart = startOfWeek();
		const draft = buildWeeklyDraft(await loadWeeklySources(user.id, weekStart));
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
