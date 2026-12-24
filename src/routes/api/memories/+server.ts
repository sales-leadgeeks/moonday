import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { ApiError, notFound, userRoute } from '$lib/server/http';
import {
	deleteMemory,
	getMemoriesByUserId,
	getMemory,
	listOngoing,
	updateMemory
} from '$lib/server/db/queries/memories';
import {
	embedMemory,
	indexMemory,
	saveMemory,
	type MemoryRejection
} from '$lib/server/memory/save';
import { isSensitiveContent } from '$lib/server/memory/sensitive';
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
const updateSchema = memoryFields.partial().extend({
	id: z.uuid(),
	/** Whether a goal or an open thread is done. */
	completed: z.boolean().optional()
});

const REJECTIONS: Record<MemoryRejection, [status: number, code: string, message: string]> = {
	confidence_threshold: [
		400,
		'INVALID_CONFIDENCE',
		'Confidence score must be at least 0.7 to save memory.'
	],
	sensitive_content: [
		400,
		'SENSITIVE_CONTENT',
		'This looks like a secret, a health detail or an exact address. MOONDAY does not keep those.'
	],
	exact_duplicate: [409, 'DUPLICATE_MEMORY', 'MOONDAY already remembers exactly this.'],
	semantic_duplicate: [409, 'DUPLICATE_MEMORY', 'MOONDAY already remembers something very close.']
};

function refusal(reason: MemoryRejection, known?: { title: string }): ApiError {
	const [status, code, message] = REJECTIONS[reason];
	return new ApiError(status, code, known ? `${message} It is called “${known.title}”.` : message);
}

export const GET = userRoute(
	{
		operation: 'memories.list',
		query: z.object({
			/** Only goals and open threads that are not done, the most important first. */
			ongoing: z.stringbool().default(false),
			limit: z.coerce.number().int().min(1).max(100).default(100)
		}),
		failure: { code: 'DATABASE_ERROR', message: 'Your memories could not be loaded.' }
	},
	async ({ user, query: { ongoing, limit } }) =>
		json(await (ongoing ? listOngoing(user.id, limit) : getMemoriesByUserId(user.id)))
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
		if (!result.saved) throw refusal(result.reason, result.known);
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
	async ({ user, body: { id, completed, ...changes } }) => {
		const before = await getMemory(user.id, id);
		if (!before) throw notFound('Memory');
		const { title, content } = { ...before, ...changes };
		const isChanged = title !== before.title || content !== before.content;
		if (isChanged && isSensitiveContent(`${title}. ${content}`)) {
			throw refusal('sensitive_content');
		}
		const updated = await updateMemory(user.id, id, {
			...changes,
			...(completed === undefined
				? {}
				: { completedAt: completed ? (before.completedAt ?? new Date()) : null })
		});
		if (!updated) throw notFound('Memory');

		if (isChanged) await indexMemory(id, await embedMemory(updated));
		return json(updated);
	}
);

export const DELETE = userRoute(
	{
		operation: 'memories.delete',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: 'The memory could not be deleted.' }
	},
	async ({ user, body }) => {
		const deleted = await deleteMemory(user.id, body.id);
		if (!deleted) throw notFound('Memory');
		return json({ success: true, deleted });
	}
);
