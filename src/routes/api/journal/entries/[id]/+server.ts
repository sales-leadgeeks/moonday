import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { getEntry } from '$lib/server/db/queries/journal';
import { notFound, userRoute } from '$lib/server/http';
import { say } from '$lib/server/messages';

export const GET = userRoute(
	{
		operation: 'entries.read',
		params: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.entriesNotLoaded }
	},
	async ({ user, params: { id } }) => {
		const entry = await getEntry(user.id, id);
		if (!entry) throw notFound('entry');
		return json(entry);
	}
);
