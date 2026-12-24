import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, userRoute } from '$lib/server/http';
import {
	deleteDailyReflection,
	getDailyReflectionsByUserId
} from '$lib/server/db/queries/reflections';
import { reflectOnDay } from '$lib/server/journal/daily';

export const GET = userRoute(
	{
		operation: 'reflections.list',
		failure: { code: 'DATABASE_ERROR', message: 'Your reflections could not be loaded.' }
	},
	async ({ user }) => json(await getDailyReflectionsByUserId(user.id))
);

export const POST = userRoute(
	{
		operation: 'reflections.create',
		rateLimit: 'reflection',
		body: z.object({ date: z.iso.date('Date must be in YYYY-MM-DD format') }),
		failure: { code: 'DATABASE_ERROR', message: 'The daily reflection could not be saved.' }
	},
	async ({ user, body }) => json(await reflectOnDay(user.id, body.date), { status: 201 })
);

export const DELETE = userRoute(
	{
		operation: 'reflections.delete',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: 'The reflection could not be deleted.' }
	},
	async ({ user, body }) => {
		const deleted = await deleteDailyReflection(user.id, body.id);
		if (!deleted) throw notFound('Reflection');
		return json({ success: true, deleted });
	}
);
