import { and, desc, eq, gte, lte } from 'drizzle-orm';
import type { EntryKind } from '../../../types/journal';
import { db } from '../client';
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
	{ from, to, limit = 100 }: { from?: string; to?: string; limit?: number } = {}
) {
	const rows = await withLinks()
		.where(
			and(
				eq(journalEntries.userId, userId),
				from ? gte(journalEntries.day, from) : undefined,
				to ? lte(journalEntries.day, to) : undefined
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

export async function createEntry(userId: string, input: EntryInput) {
	const [entry] = await db
		.insert(journalEntries)
		.values({ ...(await ownLinks(userId, input)), userId })
		.returning();
	return entry;
}

export async function updateEntry(userId: string, id: string, changes: Partial<EntryInput>) {
	const [entry] = await db
		.update(journalEntries)
		.set({ ...(await ownLinks(userId, changes)), updatedAt: new Date() })
		.where(owned(userId, id))
		.returning();
	return entry ?? null;
}

export async function deleteEntry(userId: string, id: string) {
	const [entry] = await db.delete(journalEntries).where(owned(userId, id)).returning();
	return entry ?? null;
}
