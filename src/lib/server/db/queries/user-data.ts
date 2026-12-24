import { eq } from 'drizzle-orm';
import { DATA_SECTIONS, type DataSection } from '../../../types/backup';
import type { db } from '../client';
import {
	conversations,
	dailyReflections,
	memories,
	messages,
	moodLogs,
	weeklyReflections
} from '../schema';

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export type SectionCounts = Record<DataSection, number>;

/** Everything that belongs to a user directly. Messages belong to a conversation. */
export const OWNED_TABLES = {
	conversations,
	memories,
	moodLogs,
	dailyReflections,
	weeklyReflections
} as const;
export type OwnedSection = keyof typeof OWNED_TABLES;

/** The tables differ in everything but `id` and `userId`, which is all the shared code may use. */
export const ownedTable = (section: OwnedSection) => OWNED_TABLES[section] as typeof memories;

/** Removes whole sections of a user's data and says how much that was. */
export async function deleteUserData(
	tx: Transaction,
	userId: string,
	sections: readonly OwnedSection[]
): Promise<SectionCounts> {
	const removed = Object.fromEntries(DATA_SECTIONS.map((section) => [section, 0])) as SectionCounts;
	if (sections.includes('conversations')) {
		removed.messages = await tx.$count(
			tx
				.select({ id: messages.id })
				.from(messages)
				.innerJoin(conversations, eq(messages.conversationId, conversations.id))
				.where(eq(conversations.userId, userId))
				.as('own_messages')
		);
	}
	for (const section of sections) {
		const table = ownedTable(section);
		const rows = await tx.delete(table).where(eq(table.userId, userId)).returning({ id: table.id });
		removed[section] = rows.length;
	}
	return removed;
}
