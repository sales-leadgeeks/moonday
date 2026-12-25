import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { ApiError, notFound, userRoute } from '$lib/server/http';
import { momentSchema } from '$lib/server/http/schemas';
import { createMoodLog, deleteMoodLog, getMoodLogsByUserId } from '$lib/server/db/queries/mood';

const level = z.number().int().min(1).max(5).nullish();
const moodLogSchema = z.object({
	id: z.uuid().optional(),
	moodLabel: z
		.string()
		.trim()
		.min(1, { error: () => say.refusals.moodEmpty })
		.max(50)
		.regex(/^\P{Cc}*$/u),
	moodScore: z.number().int().min(-5).max(5),
	energyLevel: level,
	stressLevel: level,
	note: z
		.string()
		.trim()
		.max(1000, { error: () => say.refusals.noteTooLong })
		.nullish(),
	createdAt: momentSchema.nullish()
});

export const GET = userRoute(
	{
		operation: 'mood.list',
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.checkInsNotLoaded }
	},
	async ({ user }) => json(await getMoodLogsByUserId(user.id))
);

export const POST = userRoute(
	{
		operation: 'mood.create',
		rateLimit: 'write',
		body: moodLogSchema,
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.checkInNotSaved }
	},
	async ({ user, body: { createdAt, note, ...body } }) => {
		const log = await createMoodLog({
			...body,
			userId: user.id,
			note: note || null,
			createdAt: createdAt ?? undefined
		});
		if (!log) throw new ApiError(409, 'DUPLICATE_ID', say.refusals.checkInNotSaved);
		return json(log, { status: 201 });
	}
);

export const DELETE = userRoute(
	{
		operation: 'mood.delete',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.checkInNotDeleted }
	},
	async ({ user, body }) => {
		const deleted = await deleteMoodLog(user.id, body.id);
		if (!deleted) throw notFound('checkIn');
		return json({ success: true, deleted });
	}
);
