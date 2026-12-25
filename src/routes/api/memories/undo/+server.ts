import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { runInBackground } from '$lib/server/background';
import { putMemoryBack } from '$lib/server/db/queries/memories';
import { notFound, userRoute } from '$lib/server/http';
import { embedMemory, indexMemory } from '$lib/server/memory/save';
import { takeForgotten } from '$lib/server/memory/undo';

/** Takes back that a memory was forgotten a moment ago. It is the same one again, with its date. */
export const POST = userRoute(
	{
		operation: 'memories.undo',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.memoryNotSaved }
	},
	async ({ user, body }) => {
		const forgotten = takeForgotten(user.id, body.id);
		if (!forgotten) throw notFound('memory');
		const memory = await putMemoryBack(forgotten);
		runInBackground('index_memory', async () => indexMemory(memory.id, await embedMemory(memory)));
		return json(memory);
	}
);
