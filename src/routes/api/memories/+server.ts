import { detectCrisisSignals } from '$lib/safety/crisis';
import { rememberForgotten } from '$lib/server/memory/undo';
import { say } from '$lib/server/messages';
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
	title: z
		.string()
		.trim()
		.min(1, { error: () => say.refusals.titleEmpty })
		.max(255, { error: () => say.refusals.conversationTitleTooLong }),
	content: z
		.string()
		.trim()
		.min(1, { error: () => say.refusals.contentEmpty })
		.max(5000, { error: () => say.refusals.contentTooLong }),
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
	completed: z.boolean().optional(),
	/** What the user was shown as known so far. If it says something else by now, nothing is overwritten. */
	insteadOf: z.string().max(10_000).optional()
});

const REJECTIONS: Record<
	MemoryRejection,
	[
		status: number,
		code: string,
		why: 'confidenceTooLow' | 'sensitiveMemory' | 'memoryKnownExactly' | 'memoryKnownClosely'
	]
> = {
	confidence_threshold: [400, 'INVALID_CONFIDENCE', 'confidenceTooLow'],
	sensitive_content: [400, 'SENSITIVE_CONTENT', 'sensitiveMemory'],
	exact_duplicate: [409, 'DUPLICATE_MEMORY', 'memoryKnownExactly'],
	semantic_duplicate: [409, 'DUPLICATE_MEMORY', 'memoryKnownClosely']
};

function refusal(reason: MemoryRejection, words: string, known?: { title: string }): ApiError {
	const [status, code, why] = REJECTIONS[reason];
	const isDark = reason === 'sensitive_content' && detectCrisisSignals(words);
	const message = say.refusals[isDark ? 'memoryAboutDanger' : why];
	return new ApiError(
		status,
		code,
		known ? say.refusals.memoryKnownAs(message, known.title) : message
	);
}

export const GET = userRoute(
	{
		operation: 'memories.list',
		query: z.object({
			/** Only goals and open threads that are not done, the most important first. */
			ongoing: z.stringbool().default(false),
			limit: z.coerce.number().int().min(1).max(100).default(100)
		}),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.memoriesNotLoaded }
	},
	async ({ user, query: { ongoing, limit } }) =>
		json(await (ongoing ? listOngoing(user.id, limit) : getMemoriesByUserId(user.id)))
);

export const POST = userRoute(
	{
		operation: 'memories.create',
		rateLimit: 'write',
		body: createSchema,
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.memoryNotSaved }
	},
	async ({ user, body }) => {
		const result = await saveMemory({ ...body, userId: user.id });
		if (!result.saved) throw refusal(result.reason, `${body.title}. ${body.content}`, result.known);
		return json(result.memory, { status: 201 });
	}
);

export const PUT = userRoute(
	{
		operation: 'memories.update',
		rateLimit: 'write',
		body: updateSchema,
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.memoryNotUpdated }
	},
	async ({ user, body: { id, completed, insteadOf, ...changes } }) => {
		const before = await getMemory(user.id, id);
		if (!before) throw notFound('memory');
		if (insteadOf !== undefined && insteadOf !== before.content) {
			throw new ApiError(409, 'MEMORY_CHANGED', say.refusals.memoryChanged);
		}
		const { title, content } = { ...before, ...changes };
		const isChanged = title !== before.title || content !== before.content;
		if (isChanged && isSensitiveContent(`${title}. ${content}`)) {
			throw refusal('sensitive_content', `${title}. ${content}`);
		}
		const updated = await updateMemory(user.id, id, {
			...changes,
			// Something new that takes the place of a goal is not done because the old one was.
			...(completed === undefined
				? insteadOf !== undefined && isChanged
					? { completedAt: null }
					: {}
				: { completedAt: completed ? (before.completedAt ?? new Date()) : null })
		});
		if (!updated) throw notFound('memory');

		if (isChanged) await indexMemory(id, await embedMemory(updated));
		return json(updated);
	}
);

export const DELETE = userRoute(
	{
		operation: 'memories.delete',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.memoryNotDeleted }
	},
	async ({ user, body }) => {
		const deleted = await deleteMemory(user.id, body.id);
		if (!deleted) throw notFound('memory');
		rememberForgotten(user.id, deleted);
		return json({ success: true, deleted });
	}
);
