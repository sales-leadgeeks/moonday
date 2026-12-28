import { and, desc, eq, gte, lte, sql } from 'drizzle-orm';
import type { EntryKind } from '../../../types/journal';
import { db } from '../client';
import { isMissingParent } from '../errors';
import { conversations, journalEntries, moodLogs } from '../schema';

export type EntryInput = {
	kind: EntryKind;
	day: string;
	title?: string | null;
	content: string;
	isDraft?: boolean;
	moodLogId?: string | null;
	conversationId?: string | null;
};

const owned = (userId: string, id: string) =>
	and(eq(journalEntries.id, id), eq(journalEntries.userId, userId));

/**
 * What an entry may point at: a check-in and a conversation of the same user. Anything else is left out
 * without a word, because the answer must not tell whether somebody else has something with that ID.
 */
async function ownLinks<T extends Pick<Partial<EntryInput>, 'moodLogId' | 'conversationId'>>(
	userId: string,
	input: T
): Promise<T> {
	const links = { ...input };
	if (input.moodLogId) {
		const [mood] = await db
			.select({ id: moodLogs.id })
			.from(moodLogs)
			.where(and(eq(moodLogs.id, input.moodLogId), eq(moodLogs.userId, userId)))
			.limit(1);
		links.moodLogId = mood?.id ?? null;
	}
	if (input.conversationId) {
		const [conversation] = await db
			.select({ id: conversations.id })
			.from(conversations)
			.where(and(eq(conversations.id, input.conversationId), eq(conversations.userId, userId)))
			.limit(1);
		links.conversationId = conversation?.id ?? null;
	}
	return links;
}

/** An entry with what it points at. A check-in or conversation that is gone is simply not there. */
const withLinks = () =>
	db
		.select({
			entry: journalEntries,
			mood: { label: moodLogs.moodLabel, score: moodLogs.moodScore, at: moodLogs.createdAt },
			conversation: { id: conversations.id, title: conversations.title }
		})
		.from(journalEntries)
		.leftJoin(moodLogs, eq(journalEntries.moodLogId, moodLogs.id))
		.leftJoin(conversations, eq(journalEntries.conversationId, conversations.id));

/** Entries of a range of days, newest first. */
export async function listEntries(
	userId: string,
	{
		from,
		to,
		drafts,
		limit = 100
	}: { from?: string; to?: string; drafts?: boolean; limit?: number } = {}
) {
	const rows = await withLinks()
		.where(
			and(
				eq(journalEntries.userId, userId),
				from ? gte(journalEntries.day, from) : undefined,
				to ? lte(journalEntries.day, to) : undefined,
				drafts === undefined ? undefined : eq(journalEntries.isDraft, drafts)
			)
		)
		.orderBy(desc(journalEntries.day), desc(journalEntries.createdAt), desc(journalEntries.id))
		.limit(limit);
	return rows.map(({ entry, mood, conversation }) => ({ ...entry, mood, conversation }));
}

export async function getEntry(userId: string, id: string) {
	const [row] = await withLinks().where(owned(userId, id)).limit(1);
	return row ? { ...row.entry, mood: row.mood, conversation: row.conversation } : null;
}

/** The entry has been changed since whoever writes now last saw it. */
export const ENTRY_CHANGED = 'changed';

/**
 * Stores a new entry. With an ID, repeating the request does not make another one: the answer to the first may have
 * got lost on its way. When the entry has other words by now, or the ID is somebody else's, it is `ENTRY_CHANGED`.
 */
export async function createEntry(userId: string, input: EntryInput & { id?: string }) {
	const store = async () =>
		db
			.insert(journalEntries)
			.values({ ...(await ownLinks(userId, input)), userId })
			.onConflictDoNothing({ target: journalEntries.id })
			.returning();
	const [entry] = await store().catch((error) => {
		// The conversation was deleted while this was on its way; the words are kept without it.
		if (isMissingParent(error)) return store();
		throw error;
	});
	if (entry) return entry;
	const [existing] = await db
		.select()
		.from(journalEntries)
		.where(owned(userId, input.id!))
		.limit(1);
	const isTheSame = existing?.content === input.content && existing.title === (input.title ?? null);
	if (!isTheSame) return ENTRY_CHANGED;
	// By now it may be finished, or belong to another day.
	const { day = existing.day, isDraft = existing.isDraft } = input;
	if (day === existing.day && isDraft === existing.isDraft) return existing;
	return (await updateEntry(userId, existing.id, { day, isDraft })) ?? ENTRY_CHANGED;
}

/**
 * Changes an entry. `basedOn` is when the version was saved that the writer had before them. Two devices may have the
 * same entry open, and the one that comes second must not silently replace what the other wrote.
 */
export async function updateEntry(
	userId: string,
	id: string,
	changes: Partial<EntryInput>,
	basedOn?: Date
) {
	const isStillTheSame = basedOn
		? // The database keeps finer times than a JavaScript date.
			sql`date_trunc('milliseconds', ${journalEntries.updatedAt}) = ${sql.param(basedOn, journalEntries.updatedAt)}`
		: undefined;
	const [entry] = await db
		.update(journalEntries)
		.set({ ...(await ownLinks(userId, changes)), updatedAt: new Date() })
		.where(and(owned(userId, id), isStillTheSame))
		.returning();
	if (entry || !basedOn) return entry ?? null;
	const [existing] = await db
		.select({ id: journalEntries.id })
		.from(journalEntries)
		.where(owned(userId, id))
		.limit(1);
	return existing ? ENTRY_CHANGED : null;
}

export async function deleteEntry(userId: string, id: string) {
	const [entry] = await db.delete(journalEntries).where(owned(userId, id)).returning();
	return entry ?? null;
}
