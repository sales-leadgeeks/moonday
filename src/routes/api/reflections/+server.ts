import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { PROVIDER_NAMES } from '$lib/config/provider-defaults';
import { sideTaskProvider } from '$lib/server/ai/side-tasks';
import { notFound, userRoute } from '$lib/server/http';
import { dayIsPlausible, timeZoneSchema } from '$lib/server/http/schemas';
import {
	deleteDailyReflection,
	getDailyReflectionsByUserId
} from '$lib/server/db/queries/reflections';
import { reflectOnDay } from '$lib/server/journal/daily';

export const GET = userRoute(
	{
		operation: 'reflections.list',
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.reflectionsNotLoaded }
	},
	async ({ user }) => json(await getDailyReflectionsByUserId(user.id))
);

export const POST = userRoute(
	{
		operation: 'reflections.create',
		rateLimit: 'reflection',
		body: z.object({
			date: z.iso
				.date({ error: () => say.refusals.wrongDate })
				.refine(dayIsPlausible, { error: () => say.refusals.wrongDate }),
			timeZone: timeZoneSchema,
			provider: z.enum(PROVIDER_NAMES).optional()
		}),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.dailyNotSaved }
	},
	async ({ user, body: { date, timeZone, provider } }) =>
		json(await reflectOnDay(user.id, date, timeZone, sideTaskProvider(provider)), { status: 201 })
);

export const DELETE = userRoute(
	{
		operation: 'reflections.delete',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.reflectionNotDeleted }
	},
	async ({ user, body }) => {
		const deleted = await deleteDailyReflection(user.id, body.id);
		if (!deleted) throw notFound('reflection');
		return json({ success: true, deleted });
	}
);
