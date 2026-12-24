import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { ApiError, notFound, userRoute } from '$lib/server/http';
import {
	deleteAllMemories,
	deleteMemory,
	getMemoriesByUserId,
	getMemory,
	updateMemory
} from '$lib/server/db/queries/memories';
import {
	clearAllLocalData,
	embedMemory,
	indexMemory,
	saveMemory,
	type MemoryRejection
} from '$lib/server/memory/save';
import { MEMORY_TYPES } from '$lib/types/memory';

const memoryFields = z.object({
	type: z.enum(MEMORY_TYPES),
	title: z.string().trim().min(1, 'Title cannot be empty').max(255, 'Title is too long'),
	content: z.string().trim().min(1, 'Content cannot be empty').max(5000, 'Content is too long'),
	importance: z.number().int().min(1).max(10),
	confidence: z.number().min(0).max(1)
});

const createSchema = memoryFields.extend({
	sourceConversationId: z.uuid().nullish(),
	sourceMessageId: z.uuid().nullish()
});
const updateSchema = memoryFields.partial().extend({ id: z.uuid() });
const deleteSchema = z.union([
	z.object({ clearAll: z.literal(true) }),
	z.object({ clearMemories: z.literal(true) }),
	z.object({ id: z.uuid() })
]);

const REJECTIONS: Record<MemoryRejection, [status: number, code: string, message: string]> = {
	confidence_threshold: [
		400,
		'INVALID_CONFIDENCE',
		'Confidence score must be at least 0.7 to save memory.'
	],
	sensitive_content: [
		400,
		'SENSITIVE_CONTENT',
		'Memory contains sensitive information and cannot be saved.'
	],
	exact_duplicate: [
		409,
		'DUPLICATE_MEMORY',
		'A memory with the exact same content already exists.'
	],
	semantic_duplicate: [409, 'DUPLICATE_MEMORY', 'A semantically similar memory already exists.']
};

export const GET = userRoute(
	{
		operation: 'memories.list',
		failure: { code: 'DATABASE_ERROR', message: 'Your memories could not be loaded.' }
	},
	async ({ user }) => json(await getMemoriesByUserId(user.id))
);

export const POST = userRoute(
	{
		operation: 'memories.create',
		rateLimit: 'write',
		body: createSchema,
		failure: { code: 'DATABASE_ERROR', message: 'The memory could not be saved.' }
	},
	async ({ user, body }) => {
		const result = await saveMemory({ ...body, userId: user.id });
		if (!result.saved) throw new ApiError(...REJECTIONS[result.reason]);
		return json(result.memory, { status: 201 });
	}
);

export const PUT = userRoute(
	{
		operation: 'memories.update',
		rateLimit: 'write',
		body: updateSchema,
		failure: { code: 'DATABASE_ERROR', message: 'The memory could not be updated.' }
	},
	async ({ user, body: { id, ...changes } }) => {
		const before = await getMemory(user.id, id);
		const updated = before && (await updateMemory(user.id, id, changes));
		if (!updated) throw notFound('Memory');

		if (updated.title !== before.title || updated.content !== before.content) {
			await indexMemory(id, await embedMemory(updated));
		}
		return json(updated);
	}
);

export const DELETE = userRoute(
	{
		operation: 'memories.delete',
		rateLimit: 'write',
		body: deleteSchema,
		failure: { code: 'DATABASE_ERROR', message: 'The memory could not be deleted.' }
	},
	async ({ user, body }) => {
		if ('clearAll' in body) {
			await clearAllLocalData(user.id);
			return json({ success: true, message: 'All local data cleared successfully.' });
		}
		if ('clearMemories' in body) {
			await deleteAllMemories(user.id);
			return json({ success: true, message: 'All saved memories were cleared.' });
		}
		const deleted = await deleteMemory(user.id, body.id);
		if (!deleted) throw notFound('Memory');
		return json({ success: true, deleted });
	}
);
