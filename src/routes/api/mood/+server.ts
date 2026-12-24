import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { ApiError, notFound, userRoute } from '$lib/server/http';
import { createMoodLog, deleteMoodLog, getMoodLogsByUserId } from '$lib/server/db/queries/mood';

const level = z.number().int().min(1).max(5).nullish();
const moodLogSchema = z.object({
	id: z.uuid().optional(),
	moodLabel: z.string().trim().min(1, 'Mood label cannot be empty').max(50),
	moodScore: z.number().int().min(-5).max(5),
	energyLevel: level,
	stressLevel: level,
	note: z.string().trim().max(1000, 'Note is too long').nullish(),
	createdAt: z.iso.datetime({ offset: true }).nullish()
});

export const GET = userRoute(
	{
		operation: 'mood.list',
		failure: { code: 'DATABASE_ERROR', message: 'Your check-ins could not be loaded.' }
	},
	async ({ user }) => json(await getMoodLogsByUserId(user.id))
);

export const POST = userRoute(
	{
		operation: 'mood.create',
		rateLimit: 'write',
		body: moodLogSchema,
		failure: { code: 'DATABASE_ERROR', message: 'The check-in could not be saved.' }
	},
	async ({ user, body: { createdAt, note, ...body } }) => {
		const log = await createMoodLog({
			...body,
			userId: user.id,
			note: note || null,
			createdAt: createdAt ? new Date(createdAt) : undefined
		});
		if (!log) throw new ApiError(409, 'DUPLICATE_ID', 'This check-in could not be saved.');
		return json(log, { status: 201 });
	}
);

export const DELETE = userRoute(
	{
		operation: 'mood.delete',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: 'The check-in could not be deleted.' }
	},
	async ({ user, body }) => {
		const deleted = await deleteMoodLog(user.id, body.id);
		if (!deleted) throw notFound('Check-in');
		return json({ success: true, deleted });
	}
);
