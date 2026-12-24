import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, userRoute } from '$lib/server/http';
import { createEntry, deleteEntry, listEntries, updateEntry } from '$lib/server/db/queries/journal';
import { ENTRY_KINDS, MAX_ENTRY_LENGTH } from '$lib/types/journal';

const entryFields = z.object({
	kind: z.enum(ENTRY_KINDS),
	day: z.iso.date(),
	title: z.string().trim().max(255, 'The title is too long').nullable(),
	content: z.string().max(MAX_ENTRY_LENGTH, 'The entry is too long'),
	isDraft: z.boolean(),
	moodLogId: z.uuid().nullable(),
	conversationId: z.uuid().nullable()
});
const hasText = ({ content, isDraft }: { content?: string; isDraft?: boolean }) =>
	isDraft === true || content === undefined || content.trim() !== '';

export const GET = userRoute(
	{
		operation: 'entries.list',
		query: z.object({
			from: z.iso.date().optional(),
			to: z.iso.date().optional(),
			limit: z.coerce.number().int().min(1).max(500).default(100)
		}),
		failure: { code: 'DATABASE_ERROR', message: 'Your journal entries could not be loaded.' }
	},
	async ({ user, query }) => json(await listEntries(user.id, query))
);

export const POST = userRoute(
	{
		operation: 'entries.create',
		rateLimit: 'write',
		body: entryFields
			.partial()
			.required({ kind: true, day: true, content: true })
			.refine(hasText, { path: ['content'], message: 'Write something first' }),
		failure: { code: 'DATABASE_ERROR', message: 'The entry could not be saved.' }
	},
	async ({ user, body }) => json(await createEntry(user.id, body), { status: 201 })
);

export const PUT = userRoute(
	{
		operation: 'entries.update',
		rateLimit: 'write',
		body: entryFields
			.partial()
			.extend({ id: z.uuid() })
			.refine(hasText, { path: ['content'], message: 'Write something first' }),
		failure: { code: 'DATABASE_ERROR', message: 'The entry could not be saved.' }
	},
	async ({ user, body: { id, ...changes } }) => {
		const entry = await updateEntry(user.id, id, changes);
		if (!entry) throw notFound('Entry');
		return json(entry);
	}
);

export const DELETE = userRoute(
	{
		operation: 'entries.delete',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: 'The entry could not be deleted.' }
	},
	async ({ user, body }) => {
		const entry = await deleteEntry(user.id, body.id);
		if (!entry) throw notFound('Entry');
		return json({ success: true });
	}
);
