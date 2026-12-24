import { randomUUID } from 'node:crypto';
import { eq, inArray } from 'drizzle-orm';
import { DATA_SECTIONS, type RestoreMode, type RestoreReport } from '../../../types/backup';
import { orderedTimes, type UserBackup } from '../../backup/format';
import { db } from '../client';
import {
	characterProfiles,
	conversations,
	memories,
	messages,
	responseFeedback,
	userProfiles,
	users
} from '../schema';
import {
	deleteUserData,
	OWNED_TABLES,
	ownedTable,
	type OwnedSection,
	type SectionCounts,
	type Transaction
} from './user-data';

/**
 * Puts a backup into the database, entirely or not at all; see `RestoreMode` for the two ways.
 *
 * A preview is the same work, rolled back at the end. Its numbers are therefore what a restore does, and
 * every rule of the database has already been checked.
 */

/** Ends a preview: everything done so far is rolled back. */
class PreviewDone extends Error {}

const CHUNK = 500;
function* chunks<T>(items: T[]): Generator<T[]> {
	for (let start = 0; start < items.length; start += CHUNK) yield items.slice(start, start + CHUNK);
}

const date = (value: string) => new Date(value);
const dates = (row: { createdAt: string; updatedAt: string }) => ({
	createdAt: date(row.createdAt),
	updatedAt: date(row.updatedAt)
});

/**
 * Which IDs of the backup can be used. One that is already the user's means "still there". One that is
 * somebody else's must be neither touched nor revealed, so that item gets a new ID.
 */
class IdPlan {
	private constructor(
		private readonly userId: string,
		private readonly owners: Map<string, string>,
		private readonly ids: Map<string, string>
	) {}

	static async make(
		userId: string,
		ids: string[],
		findOwners: (chunk: string[]) => Promise<Array<{ id: string; userId: string }>>
	): Promise<IdPlan> {
		const owners = new Map<string, string>();
		for (const chunk of chunks(ids)) {
			for (const row of await findOwners(chunk)) owners.set(row.id, row.userId);
		}
		const isForeign = (id: string) => owners.has(id) && owners.get(id) !== userId;
		return new IdPlan(
			userId,
			owners,
			new Map(ids.map((id) => [id, isForeign(id) ? randomUUID() : id]))
		);
	}

	has(id: string): boolean {
		return this.owners.get(id) === this.userId;
	}

	/** The ID to store, or `null` for something that is not part of this backup. */
	of(id: string | null): string | null {
		return (id && this.ids.get(id)) || null;
	}
}

class Restore {
	private readonly added = Object.fromEntries(
		DATA_SECTIONS.map((section) => [section, 0])
	) as SectionCounts;

	constructor(
		private readonly tx: Transaction,
		private readonly userId: string,
		private readonly backup: UserBackup,
		private readonly mode: RestoreMode
	) {}

	async run(): Promise<RestoreReport> {
		const { backup, mode, tx, userId } = this;
		const removed =
			mode === 'replace'
				? await deleteUserData(tx, userId, Object.keys(OWNED_TABLES) as OwnedSection[])
				: null;

		const conversationIds = await this.conversations();
		const messageIds = await this.messages(conversationIds);
		await this.memories(conversationIds, messageIds);
		await this.owned('moodLogs', backup.moodLogs, (log) => ({
			...log,
			createdAt: date(log.createdAt)
		}));
		// One reflection per day and per week: the user's own wins over the backup's.
		const withDates = <T extends { createdAt: string; updatedAt: string }>(row: T) => ({
			...row,
			...dates(row)
		});
		await this.owned('dailyReflections', backup.dailyReflections, withDates);
		await this.owned('weeklyReflections', backup.weeklyReflections, withDates);
		await this.profile();

		const sections = Object.fromEntries(
			DATA_SECTIONS.map((section) => {
				const inBackup =
					section === 'messages'
						? backup.conversations.reduce((sum, { messages }) => sum + messages.length, 0)
						: backup[section].length;
				const added = this.added[section];
				const kept = inBackup - added;
				return [section, { inBackup, added, kept, removed: removed?.[section] ?? 0 }];
			})
		) as RestoreReport['sections'];
		return { sections, unreadable: backup.undecryptableRows };
	}

	/** Restores rows that belong to the user directly and refer to nothing else. */
	private async owned<Row extends { id: string }>(
		section: OwnedSection,
		rows: Row[],
		toValues: (row: Row) => Record<string, unknown>
	): Promise<IdPlan> {
		const table = ownedTable(section);
		const ids = await IdPlan.make(
			this.userId,
			rows.map(({ id }) => id),
			(chunk) =>
				this.tx
					.select({ id: table.id, userId: table.userId })
					.from(table)
					.where(inArray(table.id, chunk))
		);
		for (const chunk of chunks(rows.filter(({ id }) => !ids.has(id)))) {
			const inserted = await this.tx
				.insert(table)
				.values(
					chunk.map((row) => ({
						...toValues(row),
						id: ids.of(row.id),
						userId: this.userId
					})) as unknown as Array<typeof memories.$inferInsert>
				)
				.onConflictDoNothing()
				.returning({ id: table.id });
			this.added[section] += inserted.length;
		}
		return ids;
	}

	private async conversations(): Promise<IdPlan> {
		const characters = await this.tx
			.select({ id: characterProfiles.id, tone: characterProfiles.tone })
			.from(characterProfiles);
		// The same character may have another ID on this installation.
		const findCharacter = (id: string | null, tone: string | null) =>
			(
				characters.find((character) => character.id === id) ??
				characters.find((character) => tone !== null && character.tone === tone)
			)?.id ?? null;

		return this.owned('conversations', this.backup.conversations, (conversation) => ({
			title: conversation.title,
			summary: conversation.summary,
			activeCharacterId: findCharacter(conversation.activeCharacterId, conversation.characterTone),
			memoryExtractionEnabled: conversation.memoryExtractionEnabled,
			lastEmotionLabel: conversation.lastEmotionLabel,
			lastMoodScore: conversation.lastMoodScore,
			...dates(conversation)
		}));
	}

	/** Also gives a conversation the user still has the messages it is missing. */
	private async messages(conversationIds: IdPlan): Promise<IdPlan> {
		const all = this.backup.conversations.flatMap((conversation) => {
			const conversationId = conversationIds.of(conversation.id)!;
			const times = orderedTimes(conversation.messages.map(({ createdAt }) => date(createdAt)));
			return conversation.messages.map(({ rating, ...message }, index) => ({
				rating,
				message: { ...message, conversationId, createdAt: times[index] }
			}));
		});
		const ids = await IdPlan.make(
			this.userId,
			all.map(({ message }) => message.id),
			(chunk) =>
				this.tx
					.select({ id: messages.id, userId: conversations.userId })
					.from(messages)
					.innerJoin(conversations, eq(messages.conversationId, conversations.id))
					.where(inArray(messages.id, chunk))
		);
		const missing = all.filter(({ message }) => !ids.has(message.id));
		for (const chunk of chunks(missing)) {
			await this.tx
				.insert(messages)
				.values(chunk.map(({ message }) => ({ ...message, id: ids.of(message.id)! })));
		}
		this.added.messages = missing.length;

		for (const chunk of chunks(missing.filter(({ rating }) => rating !== null))) {
			await this.tx.insert(responseFeedback).values(
				chunk.map(({ message: { id, provider, model }, rating }) => ({
					userId: this.userId,
					messageId: ids.of(id)!,
					feedbackType: rating!.type,
					provider,
					model,
					...dates(rating!)
				}))
			);
		}
		return ids;
	}

	private async memories(conversationIds: IdPlan, messageIds: IdPlan): Promise<void> {
		// The same fact under another ID is still the same fact. Contents are encrypted, so this is
		// compared here rather than in SQL.
		const normalize = (content: string) => content.toLowerCase().trim();
		const own = await this.tx
			.select({ content: memories.content })
			.from(memories)
			.where(eq(memories.userId, this.userId));
		const known = new Set(own.map(({ content }) => normalize(content)));
		const unknown =
			this.mode === 'replace'
				? this.backup.memories
				: this.backup.memories.filter(({ content }) => !known.has(normalize(content)));
		await this.owned('memories', unknown, (memory) => ({
			...memory,
			sourceConversationId: conversationIds.of(memory.sourceConversationId),
			sourceMessageId: messageIds.of(memory.sourceMessageId),
			lastReferencedAt: memory.lastReferencedAt ? date(memory.lastReferencedAt) : null,
			...dates(memory)
		}));
	}

	/** `merge` fills in what is empty; `replace` takes the backup's profile as it is. */
	private async profile(): Promise<void> {
		const { profile } = this.backup;
		const [current] = await this.tx
			.select()
			.from(userProfiles)
			.where(eq(userProfiles.id, this.userId))
			.limit(1);
		const values =
			this.mode === 'replace' || !current
				? profile
				: {
						name: current.name || profile.name,
						bio: current.bio || profile.bio,
						occupation: current.occupation || profile.occupation,
						communicationStyle: { ...profile.communicationStyle, ...current.communicationStyle },
						preferences: { ...profile.preferences, ...current.preferences }
					};
		await this.tx
			.insert(userProfiles)
			.values({ id: this.userId, ...values })
			.onConflictDoUpdate({ target: userProfiles.id, set: values });
		if (!values.name) return;
		await this.tx
			.update(users)
			.set({ displayName: values.name, updatedAt: new Date() })
			.where(eq(users.id, this.userId));
	}
}

export async function restoreBackup(
	userId: string,
	backup: UserBackup,
	{ mode, preview = false }: { mode: RestoreMode; preview?: boolean }
): Promise<RestoreReport> {
	let report: RestoreReport | undefined;
	try {
		await db.transaction(async (tx) => {
			report = await new Restore(tx, userId, backup, mode).run();
			if (preview) throw new PreviewDone();
		});
	} catch (error) {
		if (!(error instanceof PreviewDone)) throw error;
	}
	return report!;
}
