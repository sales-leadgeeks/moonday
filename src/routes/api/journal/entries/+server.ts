import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { ApiError, notFound, userRoute } from '$lib/server/http';
import { dayIsPlausible, momentSchema } from '$lib/server/http/schemas';
import {
	createEntry,
	deleteEntry,
	ENTRY_CHANGED,
	listEntries,
	updateEntry
} from '$lib/server/db/queries/journal';
import { ENTRY_CHANGED_CODE, ENTRY_KINDS, MAX_ENTRY_LENGTH } from '$lib/types/journal';

/** Somewhere on earth it is already this day. */
const latestDay = () => new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);

const entryFields = z.object({
	kind: z.enum(ENTRY_KINDS),
	day: z.iso.date().refine((day) => dayIsPlausible(day) && day <= latestDay(), {
		error: () => say.refusals.wrongDate
	}),
	title: z
		.string()
		.trim()
		.max(255, { error: () => say.refusals.titleTooLong })
		.nullable(),
	content: z.string().max(MAX_ENTRY_LENGTH, { error: () => say.refusals.entryTooLong }),
	isDraft: z.boolean(),
	moodLogId: z.uuid().nullable(),
	conversationId: z.uuid().nullable()
});
/** The longest entry in a script whose letters take four bytes, and room for the rest. */
const MAX_ENTRY_BYTES = MAX_ENTRY_LENGTH * 4 + 16 * 1024;
const changedElsewhere = () => new ApiError(409, ENTRY_CHANGED_CODE, say.refusals.entryChanged);

const hasText = ({ content, isDraft }: { content?: string; isDraft?: boolean }) =>
	isDraft === true || content === undefined || content.trim() !== '';

export const GET = userRoute(
	{
		operation: 'entries.list',
		query: z.object({
			from: z.iso.date().optional(),
			to: z.iso.date().optional(),
			/** Only what is not finished, however long ago it was begun. */
			drafts: z.stringbool().optional(),
			limit: z.coerce.number().int().min(1).max(500).default(100)
		}),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.entriesNotLoaded }
	},
	async ({ user, query }) => json(await listEntries(user.id, query))
);

export const POST = userRoute(
	{
		operation: 'entries.create',
		rateLimit: 'write',
		maxBodyBytes: MAX_ENTRY_BYTES,
		body: entryFields
			.partial()
			.required({ kind: true, day: true, content: true })
			// Chosen by whoever writes, so that asking twice makes one entry.
			.extend({ id: z.uuid().optional() })
			.refine(hasText, { path: ['content'], error: () => say.refusals.writeFirst }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.entryNotSaved }
	},
	async ({ user, body }) => {
		const entry = await createEntry(user.id, body);
		if (entry === ENTRY_CHANGED) throw changedElsewhere();
		return json(entry, { status: 201 });
	}
);

export const PUT = userRoute(
	{
		operation: 'entries.update',
		rateLimit: 'write',
		maxBodyBytes: MAX_ENTRY_BYTES,
		body: entryFields
			.partial()
			.extend({
				id: z.uuid(),
				/** When the version was saved that the writer had before them. Without it, theirs simply wins. */
				basedOn: momentSchema.optional()
			})
			.refine(hasText, { path: ['content'], error: () => say.refusals.writeFirst }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.entryNotSaved }
	},
	async ({ user, body: { id, basedOn, ...changes } }) => {
		const entry = await updateEntry(user.id, id, changes, basedOn);
		if (!entry) throw notFound('entry');
		if (entry === ENTRY_CHANGED) throw changedElsewhere();
		return json(entry);
	}
);

export const DELETE = userRoute(
	{
		operation: 'entries.delete',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.entryNotDeleted }
	},
	async ({ user, body }) => {
		const entry = await deleteEntry(user.id, body.id);
		if (!entry) throw notFound('entry');
		return json({ success: true });
	}
);
