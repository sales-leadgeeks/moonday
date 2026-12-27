import { and, count, eq, min } from 'drizzle-orm';
import { DATA_SECTIONS, type DataSection } from '../../../types/backup';
import type { Deletable, PrivacyReport, StoredCount } from '../../../types/privacy';
import { db } from '../client';
import {
	accounts,
	aiProviderLogs,
	characterProfiles,
	conversations,
	dailyReflections,
	dismissedPatterns,
	journalEntries,
	memories,
	messages,
	moodLogs,
	userProfiles,
	users,
	weeklyReflections
} from '../schema';
import { DEFAULT_DISPLAY_NAME, type User } from './users';

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type SectionCounts = Record<DataSection, number>;

/** Everything that belongs to a user directly. Messages belong to a conversation. */
export const OWNED_TABLES = {
	conversations,
	memories,
	moodLogs,
	dailyReflections,
	weeklyReflections,
	dismissedPatterns,
	journalEntries,
	/** Built-in characters belong to nobody and are never among them. */
	characters: characterProfiles
} as const;
export type OwnedSection = keyof typeof OWNED_TABLES;
const OWNED_SECTIONS = Object.keys(OWNED_TABLES) as OwnedSection[];

/** The tables differ in everything but these columns, which is all the shared code may use. */
export const ownedTable = (section: OwnedSection) => OWNED_TABLES[section] as typeof memories;

const ownConversation = (userId: string) =>
	and(eq(messages.conversationId, conversations.id), eq(conversations.userId, userId));

/** Removes whole sections of a user's data and says how much that was. */
export async function deleteSections(
	tx: Transaction,
	userId: string,
	sections: readonly OwnedSection[] = OWNED_SECTIONS
): Promise<SectionCounts> {
	const removed = Object.fromEntries(DATA_SECTIONS.map((section) => [section, 0])) as SectionCounts;
	if (sections.includes('conversations')) {
		// Messages and their ratings go with the conversations, so they are counted before.
		const [own] = await tx
			.select({ count: count() })
			.from(messages)
			.innerJoin(conversations, ownConversation(userId));
		removed.messages = own.count;
	}
	for (const section of sections) {
		const table = ownedTable(section);
		const rows = await tx.delete(table).where(eq(table.userId, userId)).returning({ id: table.id });
		removed[section] = rows.length;
	}
	return removed;
}

/** Deletes what the user chose, all of it or nothing. */
export async function deleteUserData(
	userId: string,
	chosen: readonly Deletable[]
): Promise<SectionCounts> {
	return db.transaction(async (tx) => {
		// After a restore that is still running, not in the middle of it.
		await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
		if (chosen.includes('profile')) {
			await tx.delete(userProfiles).where(eq(userProfiles.id, userId));
			await tx
				.update(users)
				.set({ displayName: DEFAULT_DISPLAY_NAME, updatedAt: new Date() })
				.where(eq(users.id, userId));
		}
		const sections = chosen.flatMap((item): OwnedSection[] => {
			if (item === 'profile') return [];
			return item === 'reflections'
				? ['dailyReflections', 'weeklyReflections', 'dismissedPatterns']
				: [item];
		});
		return deleteSections(tx, userId, sections);
	});
}

/**
 * Removes the user and everything that belongs to them; the foreign keys see to that. Provider
 * statistics name no user, so they go once nobody is left whose use they could describe.
 *
 * The owner keeps the way in: a new, empty user takes over the name and password, because otherwise
 * nobody could look after this installation. Returns that user, or `null` when nobody took over.
 */
export async function deleteUser(userId: string): Promise<User | null> {
	return db.transaction(async (tx) => {
		const [login] = await tx
			.select()
			.from(accounts)
			.where(and(eq(accounts.userId, userId), eq(accounts.role, 'owner')))
			// A password that is being changed right now must not be lost.
			.for('update');
		await tx.delete(users).where(eq(users.id, userId));
		const [anyone] = await tx.select({ id: users.id }).from(users).limit(1);
		if (!anyone) {
			await tx.delete(aiProviderLogs);
			// The built-in ones come back by themselves, under whichever key there is then.
			await tx.delete(characterProfiles);
		}
		if (!login) return null;

		const [successor] = await tx
			.insert(users)
			.values({ displayName: DEFAULT_DISPLAY_NAME })
			.returning();
		await tx.insert(accounts).values({ ...login, userId: successor.id });
		return successor;
	});
}

/** How much of each kind is stored, and since when. */
export async function summarizeUserData(
	userId: string
): Promise<Pick<PrivacyReport, 'stored' | 'hasProfile'>> {
	const [ownMessages] = await db
		.select({ count: count(), since: min(messages.createdAt) })
		.from(messages)
		.innerJoin(conversations, ownConversation(userId));
	const summaries: Array<[DataSection, typeof ownMessages]> = [['messages', ownMessages]];
	for (const section of OWNED_SECTIONS) {
		const table = ownedTable(section);
		const [summary] = await db
			.select({ count: count(), since: min(table.createdAt) })
			.from(table)
			.where(eq(table.userId, userId));
		summaries.push([section, summary]);
	}
	const [profile] = await db
		.select()
		.from(userProfiles)
		.where(eq(userProfiles.id, userId))
		.limit(1);
	return {
		stored: Object.fromEntries(
			summaries.map(([section, { count, since }]) => [
				section,
				{ count, since: since?.toISOString() ?? null }
			])
		) as Record<DataSection, StoredCount>,
		hasProfile: Boolean(
			profile &&
			(profile.name ||
				profile.bio ||
				profile.occupation ||
				Object.keys(profile.communicationStyle).length > 0 ||
				Object.keys(profile.preferences).length > 0)
		)
	};
}
