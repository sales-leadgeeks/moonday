import { createHash } from 'node:crypto';
import { and, eq, inArray, isNull, lt } from 'drizzle-orm';
import {
	DATA_SECTIONS,
	PROFILE_PARTS,
	type ProfilePart,
	type RestoreMode,
	type RestoreReport
} from '../../../types/backup';
import { orderedTimes, type UserBackup } from '../../backup/format';
import { builtinCharacter } from '../../../characters/builtin';
import { ensureBuiltinRow } from '../../characters/rows';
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
	deleteSections,
	ownedTable,
	type OwnedSection,
	type SectionCounts,
	type Transaction
} from './user-data';
import { DEFAULT_DISPLAY_NAME } from './users';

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

/** The columns with what somebody wrote or chose. Where they agree, nothing of the backup is missing. */
const WORDS: Record<OwnedSection, string[]> = {
	conversations: ['title'],
	characters: ['name', 'description', 'systemPrompt'],
	memories: ['type', 'title', 'content'],
	moodLogs: ['moodLabel', 'moodScore', 'note'],
	dailyReflections: ['moodSummary', 'emotionalSummary', 'importantEvents', 'suggestedFocus'],
	weeklyReflections: ['summary', 'whatHelped', 'whatFeltHeavy', 'suggestedFocus', 'correction'],
	journalEntries: ['day', 'title', 'content'],
	dismissedPatterns: []
};
const isSameIn = (section: OwnedSection, one: object, other: object) =>
	WORDS[section].every((column) => {
		const [here, there] = [one, other].map((row) => (row as Record<string, unknown>)[column]);
		return (here ?? null) === (there ?? null);
	});

const date = (value: string) => new Date(value);
const dates = (row: { createdAt: string; updatedAt: string }) => ({
	createdAt: date(row.createdAt),
	updatedAt: date(row.updatedAt)
});

/** The ID that stands for an item of the backup when its own is taken. The same each time for each person. */
function substituteId(userId: string, id: string): string {
	const digest = createHash('sha256').update(`${userId}:${id}`).digest('hex');
	// Version 8 is for IDs that somebody worked out themselves.
	return [
		digest.slice(0, 8),
		digest.slice(8, 12),
		`8${digest.slice(13, 16)}`,
		`a${digest.slice(17, 20)}`,
		digest.slice(20, 32)
	].join('-');
}

/**
 * Which IDs of the backup can be used. One that is already the user's means "still there". One that is
 * somebody else's must be neither touched nor revealed, so that item gets another, and finds itself again when
 * the same backup is merged once more.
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
		const planned = new Map(
			ids.map((id) => [id, isForeign(id) ? substituteId(userId, id) : id] as const)
		);
		for (const chunk of chunks(ids.filter(isForeign).map((id) => planned.get(id)!))) {
			for (const row of await findOwners(chunk)) owners.set(row.id, row.userId);
		}
		return new IdPlan(userId, owners, planned);
	}

	/** Whether the user still has this item of the backup. */
	has(id: string): boolean {
		return this.owners.get(this.ids.get(id) ?? id) === this.userId;
	}

	/** The ID to store, or `null` for something that is not part of this backup. */
	of(id: string | null): string | null {
		return (id && this.ids.get(id)) || null;
	}
}

type About = Pick<typeof userProfiles.$inferSelect, ProfilePart>;

/** What the preview tells about the profile: a file may bring a phone number for an emergency that is not the user's. */
function whatChanges(before: About | undefined, after: About) {
	const isSame = (part: ProfilePart) => {
		const [old, now] = [before?.[part], after[part]].map((value) =>
			value && typeof value === 'object'
				? JSON.stringify(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))
				: value || ''
		);
		return old === now || (now === '[]' && !old);
	};
	const numberIn = (about?: About) => about?.preferences.localEmergencyNumber ?? '';
	const [old, now] = [numberIn(before), numberIn(after)];
	return {
		profile: PROFILE_PARTS.filter((part) => !isSame(part)),
		emergencyNumber: old === now ? null : now
	};
}

class Restore {
	private readonly added = Object.fromEntries(
		DATA_SECTIONS.map((section) => [section, 0])
	) as SectionCounts;
	/** What is not here as it is in the backup, and stays that way. */
	private readonly different = Object.fromEntries(
		DATA_SECTIONS.map((section) => [section, 0])
	) as SectionCounts;
	/** The messages of the backup, by their ID in it, that are in the database now. */
	private stored: ReadonlySet<string> = new Set();

	constructor(
		private readonly tx: Transaction,
		private readonly userId: string,
		private readonly backup: UserBackup,
		private readonly mode: RestoreMode
	) {}

	async run(): Promise<RestoreReport> {
		const { backup, mode, tx, userId } = this;
		// One restore at a time for each user, or two replacements would add up.
		await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
		const removed = mode === 'replace' ? await deleteSections(tx, userId) : null;

		const conversationIds = await this.conversations(await this.characters());
		const messageIds = await this.messages(conversationIds);
		await this.memories(conversationIds, messageIds);
		const moodIds = await this.owned('moodLogs', backup.moodLogs, (log) => ({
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
		await this.owned('journalEntries', backup.journalEntries, (entry) => ({
			...withDates(entry),
			moodLogId: moodIds.of(entry.moodLogId),
			conversationId: conversationIds.of(entry.conversationId)
		}));
		await this.owned('dismissedPatterns', backup.dismissedPatterns, (pattern) => ({
			...pattern,
			createdAt: date(pattern.createdAt)
		}));
		const about = await this.profile();

		const sections = Object.fromEntries(
			DATA_SECTIONS.map((section) => {
				const inBackup =
					section === 'messages'
						? backup.conversations.reduce((sum, { messages }) => sum + messages.length, 0)
						: backup[section].length;
				const added = this.added[section];
				const different = this.different[section];
				const kept = inBackup - added - different;
				return [section, { inBackup, added, kept, different, removed: removed?.[section] ?? 0 }];
			})
		) as RestoreReport['sections'];
		return { sections, ...about, unreadable: backup.undecryptableRows };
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
			// Only reflections have a counterpart that may win. A conversation that cannot be stored under its
			// ID belongs to someone else since a moment ago, and its messages must not follow it there.
			if (section === 'conversations' && inserted.length !== chunk.length) {
				throw new Error('A conversation ID was taken during the restore.');
			}
			this.added[section] += inserted.length;
			this.different[section] += chunk.length - inserted.length;
		}
		for (const chunk of chunks(rows.filter(({ id }) => ids.has(id)))) {
			const own = chunk.map(({ id }) => ids.of(id)!);
			const current = await this.tx.select().from(table).where(inArray(table.id, own));
			const here = new Map(current.map((row) => [row.id, row]));
			this.different[section] += chunk.filter((row) => {
				const mine = here.get(ids.of(row.id)!);
				return !mine || !isSameIn(section, mine, toValues(row));
			}).length;
		}
		return ids;
	}

	private async characters(): Promise<IdPlan> {
		return this.owned('characters', this.backup.characters, ({ look, guide, ...character }) => ({
			...character,
			tone: look,
			systemPrompt: guide,
			...dates(character)
		}));
	}

	private async conversations(characterIds: IdPlan): Promise<IdPlan> {
		// A built-in character has no row before somebody talks to it, and on a new installation nobody has.
		const wanted = new Set(
			this.backup.conversations.map(({ characterTone }) => builtinCharacter(characterTone)?.key)
		);
		for (const key of wanted) if (key) await ensureBuiltinRow(this.tx, key);
		const builtin = await this.tx
			.select({ id: characterProfiles.id, tone: characterProfiles.tone })
			.from(characterProfiles)
			.where(isNull(characterProfiles.userId));
		// The user's own come with the backup. A built-in one may have another ID on this installation.
		const findCharacter = (id: string | null, tone: string | null) =>
			characterIds.of(id) ??
			(
				builtin.find((character) => character.id === id) ??
				builtin.find((character) => tone !== null && character.tone === tone)
			)?.id ??
			null;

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

	/**
	 * Restores the messages of new conversations, and those missing from a conversation the user still has.
	 * One that was edited or continued since stays as it is: the messages the user replaced would otherwise
	 * come back in between.
	 */
	private async messages(conversationIds: IdPlan): Promise<IdPlan> {
		const all = this.backup.conversations.flatMap((conversation) => {
			const conversationId = conversationIds.of(conversation.id)!;
			const times = orderedTimes(conversation.messages.map(({ createdAt }) => date(createdAt)));
			const before = new Set<string>();
			return conversation.messages.map(({ rating, replyToId, ...message }, index) => {
				const answers = message.role === 'assistant' && replyToId && before.has(replyToId);
				before.add(message.id);
				return {
					rating,
					message: {
						...message,
						replyToId: answers ? replyToId : null,
						conversationId,
						createdAt: times[index]
					}
				};
			});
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
		const { movedOn, unchanged } = await this.compareWithNow(conversationIds, ids);
		const missing = all.filter(
			({ message }) => !ids.has(message.id) && !movedOn.has(message.conversationId)
		);
		for (const chunk of chunks(missing)) {
			await this.tx.insert(messages).values(
				chunk.map(({ message }) => ({
					...message,
					id: ids.of(message.id)!,
					replyToId: message.replyToId && (ids.of(message.replyToId) ?? null)
				}))
			);
			// The embedded database works in this very process. Others get their turn in between.
			await new Promise((resolve) => setImmediate(resolve));
		}
		this.added.messages = missing.length;
		this.different.messages = all.length - missing.length - unchanged;
		await this.raise(
			conversationIds,
			new Set(missing.map(({ message }) => message.conversationId))
		);
		this.stored = new Set([
			...all.map(({ message }) => message.id).filter((id) => ids.has(id)),
			...missing.map(({ message }) => message.id)
		]);
		await this.recaps(conversationIds, ids);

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

	/** A recap counts only with the message it reaches to, and that comes after the conversation. */
	private async recaps(conversationIds: IdPlan, messageIds: IdPlan): Promise<void> {
		for (const conversation of this.backup.conversations) {
			const { id, summary, summaryThroughMessageId: through } = conversation;
			if (!summary || !through || !this.stored.has(through) || conversationIds.has(id)) continue;
			// In a file that somebody changed by hand it may be one from somewhere else.
			if (!conversation.messages.some((message) => message.id === through)) continue;
			await this.tx
				.update(conversations)
				.set({ summaryThroughMessageId: messageIds.of(through) })
				.where(eq(conversations.id, conversationIds.of(id)!));
		}
	}

	/** A conversation that got newer messages stands in the list where they belong. */
	private async raise(conversationIds: IdPlan, changed: ReadonlySet<string>): Promise<void> {
		for (const conversation of this.backup.conversations) {
			const id = conversationIds.of(conversation.id)!;
			if (!changed.has(id)) continue;
			const updatedAt = date(conversation.updatedAt);
			await this.tx
				.update(conversations)
				.set({ updatedAt })
				.where(and(eq(conversations.id, id), lt(conversations.updatedAt, updatedAt)));
		}
	}

	/**
	 * The conversations the user still has that hold anything the backup does not know, and how many messages of the backup are
	 * here as they were.
	 */
	private async compareWithNow(
		conversationIds: IdPlan,
		messageIds: IdPlan
	): Promise<{ movedOn: Set<string>; unchanged: number }> {
		const kept = this.backup.conversations.filter(({ id }) => conversationIds.has(id));
		const known = new Map(
			kept.flatMap(({ messages }) =>
				messages.map(({ id, content }) => [messageIds.of(id), content])
			)
		);
		const movedOn = new Set<string>();
		let unchanged = 0;
		for (const chunk of chunks(kept.map(({ id }) => conversationIds.of(id)!))) {
			const current = await this.tx
				.select({
					id: messages.id,
					conversationId: messages.conversationId,
					content: messages.content
				})
				.from(messages)
				.where(inArray(messages.conversationId, chunk));
			for (const { id, conversationId, content } of current) {
				if (known.get(id) === content) unchanged++;
				else movedOn.add(conversationId);
			}
		}
		return { movedOn, unchanged };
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
			// It may have been edited away since. What the user approved stays without it.
			sourceMessageId:
				memory.sourceMessageId && this.stored.has(memory.sourceMessageId)
					? messageIds.of(memory.sourceMessageId)
					: null,
			lastReferencedAt: memory.lastReferencedAt ? date(memory.lastReferencedAt) : null,
			completedAt: memory.completedAt ? date(memory.completedAt) : null,
			...dates(memory)
		}));
	}

	/** `merge` fills in what is empty and writes nothing else; `replace` takes the backup's profile. */
	private async profile(): Promise<Pick<RestoreReport, 'profile' | 'emergencyNumber'>> {
		const { profile } = this.backup;
		const [current] = await this.tx
			.select()
			.from(userProfiles)
			.where(eq(userProfiles.id, this.userId))
			.limit(1);
		if (this.mode === 'replace' || !current) {
			await this.tx
				.insert(userProfiles)
				.values({ id: this.userId, ...profile })
				.onConflictDoUpdate({ target: userProfiles.id, set: profile });
			const isRenamed = await this.nameUser(profile.name || DEFAULT_DISPLAY_NAME);
			const changes = whatChanges(current, profile);
			if (isRenamed && !changes.profile.includes('name')) changes.profile.unshift('name');
			return changes;
		}
		// Only the empty fields. Writing back the others would replace a text that cannot be read right now
		// with the placeholder that stands in for it.
		const missing = {
			...(current.name ? {} : { name: profile.name }),
			...(current.bio ? {} : { bio: profile.bio }),
			...(current.occupation ? {} : { occupation: profile.occupation }),
			communicationStyle: { ...profile.communicationStyle, ...current.communicationStyle },
			preferences: { ...profile.preferences, ...current.preferences }
		};
		await this.tx.update(userProfiles).set(missing).where(eq(userProfiles.id, this.userId));
		if (!current.name && profile.name) await this.nameUser(profile.name);
		return whatChanges(current, { ...current, ...missing });
	}

	/** The name others see where people sign in. Tells whether it was another one. */
	private async nameUser(displayName: string): Promise<boolean> {
		const [before] = await this.tx
			.select({ displayName: users.displayName })
			.from(users)
			.where(eq(users.id, this.userId));
		await this.tx
			.update(users)
			.set({ displayName, updatedAt: new Date() })
			.where(eq(users.id, this.userId));
		return before?.displayName !== displayName;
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
