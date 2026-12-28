import { getOrCreateProfile, updatePreferences } from '../lib/server/db/queries/profiles';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { eq, getTableColumns, inArray, sql } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';
import { insertFullUser } from './helpers/full-user';
import { ensureBuiltinRow } from '../lib/server/characters/rows';
import { closeDatabase, db } from '../lib/server/db/client';
import { collectUserExport } from '../lib/server/db/queries/export';
import { restoreBackup } from '../lib/server/db/queries/restore';
import type { RestoreReport } from '../lib/types/backup';
import {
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
} from '../lib/server/db/schema';
import {
	BACKUP_VERSION,
	BackupFormatError,
	readBackup,
	type UserBackup
} from '../lib/server/backup/format';
import { decryptBackup, encryptBackup, isEncryptedBackup } from '../lib/server/backup/crypto';
import { resetRateLimits } from '../lib/server/rateLimiter';
import { POST as exportEncrypted } from '../routes/api/export/+server';
import { POST as importBackup } from '../routes/api/import/+server';

const PASSPHRASE = 'tidal pools at dusk';
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
/** Everything but the moment it was made. */
const contents = (backup: UserBackup) => ({ ...backup, exportedAt: null });

/** A file as the first export wrote it. */
const VERSION_1 = {
	exportedAt: '2026-10-04T08:00:00.000Z',
	app: { name: 'MOONDAY', schemaVersion: 1 },
	profile: { name: 'Mira', bio: null, occupation: 'Gardener', preferences: {} },
	memories: [
		{
			id: '10000000-0000-4000-8000-000000000001',
			type: 'preference',
			title: 'Tea',
			content: 'Mira drinks jasmine tea in the evening.',
			importance: 5,
			confidence: 0.9,
			isSensitive: false,
			createdAt: '2026-10-01T08:00:00.000Z',
			updatedAt: '2026-10-01T08:00:00.000Z'
		}
	],
	moodLogs: [],
	dailyReflections: [],
	weeklyReflections: [],
	conversations: [
		{
			id: '20000000-0000-4000-8000-000000000001',
			title: 'First evening',
			summary: null,
			activeCharacterId: '30000000-0000-4000-8000-000000000001',
			lastEmotionLabel: 'calm',
			createdAt: '2026-10-01T08:00:00.000Z',
			updatedAt: '2026-10-01T08:05:00.000Z',
			messages: ['Hello', 'Good evening'].map((content, index) => ({
				id: `40000000-0000-4000-8000-00000000000${index}`,
				role: index ? 'assistant' : 'user',
				content,
				provider: null,
				model: null,
				emotionLabel: null,
				moodScore: null,
				emotionConfidence: null,
				createdAt: '2026-10-01T08:00:00.000Z'
			}))
		}
	],
	undecryptableRows: 0
};

describe('backup file', () => {
	it('reads the first version and fills in what it did not have', () => {
		const backup = readBackup(copy(VERSION_1));
		expect(backup.app.schemaVersion).toBe(BACKUP_VERSION);
		expect(backup.conversations[0]).toMatchObject({ memoryExtractionEnabled: true });
		expect(backup.conversations[0].messages[0]).toMatchObject({ content: 'Hello', rating: null });
		expect(backup.memories[0]).toMatchObject({ title: 'Tea', sourceMessageId: null });
		// The first version took any word for the kind of a memory, and one of them is no reason to refuse everything.
		const [memory] = VERSION_1.memories;
		const other = readBackup({ ...VERSION_1, memories: [{ ...memory, type: 'fun_fact' }] });
		expect(other.memories[0].type).toBe('core_memory');
	});

	it.each([
		['something else', { hello: 'world' }, 'not_a_backup'],
		['a list', [1, 2], 'not_a_backup'],
		['nothing', null, 'not_a_backup'],
		['version 0', { app: { name: 'MOONDAY', schemaVersion: 0 } }, 'not_a_backup'],
		[
			'a newer version',
			{ app: { name: 'MOONDAY', schemaVersion: BACKUP_VERSION + 1 } },
			'newer_version'
		],
		['a missing part', { ...VERSION_1, moodLogs: undefined }, 'invalid'],
		['a conversation without messages', { ...VERSION_1, conversations: [{}] }, 'invalid'],
		['a wrong type', { ...VERSION_1, memories: 'none' }, 'invalid'],
		[
			'a repeated entry',
			{ ...VERSION_1, conversations: [VERSION_1.conversations[0], VERSION_1.conversations[0]] },
			'invalid'
		],
		[
			'a message that speaks as the system',
			{
				...VERSION_1,
				conversations: [
					{
						...VERSION_1.conversations[0],
						messages: [{ ...VERSION_1.conversations[0].messages[0], role: 'system' }]
					}
				]
			},
			'invalid'
		]
	])('refuses %s', (_, file, problem) => {
		expect(() => readBackup(copy(file))).toThrow(expect.objectContaining({ problem }));
	});

	it('does not take the name that stood in for none for a name', () => {
		const file = copy(VERSION_1) as unknown as UserBackup;
		file.profile.name = 'Local User';
		expect(readBackup(file).profile.name).toBe('');
	});

	it('refuses what the database could not store, and says where it is', () => {
		const id = randomUUID();
		const damaged: Array<[string, (file: Record<string, unknown[]>) => void]> = [
			['moodLogs.0.moodLabel', (file) => (file.moodLogs = [{ id, moodLabel: 'cal\0m' }])],
			['exportedAt', (file) => Object.assign(file, { exportedAt: '0000-01-01T00:00:00.000Z' })],
			[
				'conversations.0.messages.1.model',
				(file) =>
					Object.assign((file.conversations[0] as { messages: object[] }).messages[1], {
						model: 'gp\0t'
					})
			],
			['dailyReflections.0.date', (file) => (file.dailyReflections = [{ id, date: '0000-01-01' }])],
			[
				'profile.communicationStyle',
				(file) => Object.assign(file.profile, { communicationStyle: { tone: 'half \ud83c' } })
			]
		];
		for (const [place, damage] of damaged) {
			const file = copy(VERSION_1) as unknown as Record<string, unknown[]>;
			damage(file);
			expect(() => readBackup(file), place).toThrow(new RegExp(place.replaceAll('.', '\\.')));
		}
	});

	it('takes words with a character that nobody can see, which can be stored because words are encrypted', () => {
		const file = copy(VERSION_1) as unknown as UserBackup;
		Object.assign(file.memories[0], { title: 'Te\0a', content: 'Half \ud83c an emoji' });
		file.conversations[0].messages[1].content = 'de\0nition';
		const { conversations, memories } = readBackup(file);
		expect(memories[0]).toMatchObject({ title: 'Tea', content: 'Half \ufffd an emoji' });
		expect(conversations[0].messages[1].content).toBe('denition');
	});

	it('names the damaged place but never its content', () => {
		const file = copy(VERSION_1) as unknown as UserBackup;
		file.conversations[0].messages[1].createdAt = 'my private words';
		try {
			readBackup(file);
			expect.unreachable();
		} catch (error) {
			expect(error).toBeInstanceOf(BackupFormatError);
			expect((error as Error).message).toContain('conversations.0.messages.1.createdAt');
			expect((error as Error).message).not.toContain('private');
		}
	});
});

describe('passphrase protection', () => {
	it('opens with the passphrase only, however it was typed', async () => {
		const text = JSON.stringify({ note: 'Très privé 🌙' });
		const file = copy(await encryptBackup(text, 'café au clair de lune'));
		// The same words and the same passphrase must not look the same twice.
		const again = await encryptBackup(text, 'café au clair de lune');
		expect(again.kdf.salt).not.toBe(file.kdf.salt);
		expect(again.cipher.iv).not.toBe(file.cipher.iv);
		expect(isEncryptedBackup(file)).toBe(true);
		expect(JSON.stringify(file)).not.toContain('privé');
		// The same letters as separate accents.
		expect(await decryptBackup(file, 'café au clair de lune')).toBe(text);
		await expect(decryptBackup(file, 'cafe au clair de lune')).rejects.toThrow('passphrase');
	});

	it('notices any change to the file and refuses costly or weak parameters', async () => {
		const file = await encryptBackup('{}', PASSPHRASE);
		const changes = [
			{ data: Buffer.from('[]').toString('base64') },
			{ cipher: { ...file.cipher, tag: file.cipher.tag.slice(0, 8) } },
			{ kdf: { ...file.kdf, salt: Buffer.alloc(16).toString('base64') } },
			{ kdf: { ...file.kdf, N: 2 ** 18 } },
			{ kdf: { ...file.kdf, p: 4 } },
			{ kdf: { ...file.kdf, N: 2 } },
			{ kdf: { ...file.kdf, N: 100_000 } }
		];
		for (const change of changes) {
			await expect(decryptBackup({ ...file, ...change }, PASSPHRASE)).rejects.toThrow('passphrase');
		}
	});
});

describe.skipIf(!databaseAvailable)('restore', () => {
	let characterId: string;
	const created: string[] = [];

	async function createUser(displayName: string) {
		const [user] = await db.insert(users).values({ displayName }).returning();
		created.push(user.id);
		return user.id;
	}

	async function createFullUser() {
		const userId = await insertFullUser({ characterId });
		created.push(userId);
		return userId;
	}

	const added = (report: RestoreReport) =>
		Object.fromEntries(Object.entries(report.sections).map(([name, { added }]) => [name, added]));
	const FULL = {
		conversations: 2,
		messages: 13,
		memories: 2,
		moodLogs: 1,
		dailyReflections: 1,
		weeklyReflections: 1,
		dismissedPatterns: 1,
		journalEntries: 1,
		characters: 1
	};
	const NONE = Object.fromEntries(Object.keys(FULL).map((name) => [name, 0]));

	beforeEach(async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		resetRateLimits();
		const [character] = await db
			.insert(characterProfiles)
			.values({ name: 'Backup test', tone: 'backup-test', systemPrompt: 'Be kind.' })
			.returning();
		characterId = character.id;
	});
	afterEach(async () => {
		vi.restoreAllMocks();
		for (const id of created.splice(0)) await db.delete(users).where(eq(users.id, id));
		await db.delete(characterProfiles).where(eq(characterProfiles.id, characterId));
	});
	afterAll(() => closeDatabase());

	/** What is stored about somebody, as it stands in the tables. */
	const rowsOf = async (userId: string) => {
		const without = <T extends object>(rows: T[], ...names: Array<keyof T>) =>
			rows.map((row) =>
				Object.fromEntries(Object.entries(row).filter(([name]) => !names.includes(name as keyof T)))
			);
		return {
			memories: without(
				await db.select().from(memories).where(eq(memories.userId, userId)).orderBy(memories.id),
				'userId'
			),
			checkIns: without(
				await db.select().from(moodLogs).where(eq(moodLogs.userId, userId)).orderBy(moodLogs.id),
				'userId'
			),
			entries: without(
				await db
					.select()
					.from(journalEntries)
					.where(eq(journalEntries.userId, userId))
					.orderBy(journalEntries.id),
				'userId'
			),
			days: without(
				await db
					.select()
					.from(dailyReflections)
					.where(eq(dailyReflections.userId, userId))
					.orderBy(dailyReflections.id),
				'userId'
			),
			weeks: without(
				await db
					.select()
					.from(weeklyReflections)
					.where(eq(weeklyReflections.userId, userId))
					.orderBy(weeklyReflections.id),
				'userId'
			),
			characters: without(
				await db
					.select()
					.from(characterProfiles)
					.where(eq(characterProfiles.userId, userId))
					.orderBy(characterProfiles.id),
				'userId'
			)
		};
	};

	it('brings everything back exactly as it was, on a new installation', async () => {
		const original = await createFullUser();
		const backup = await collectUserExport(original);
		const before = await rowsOf(original);
		await db.delete(users).where(eq(users.id, original));

		const report = await restoreBackup(await createUser('New'), readBackup(copy(backup)), {
			mode: 'replace'
		});
		expect(added(report)).toEqual(FULL);
		const restored = await collectUserExport(created.at(-1)!);
		expect(contents(restored)).toEqual(contents(backup));
		// And in the database: a mistake in the export would be in both files.
		expect(await rowsOf(created.at(-1)!)).toEqual(before);
		expect(restored.conversations[0].messages.map(({ content }) => content)[11]).toContain(
			'Line 11'
		);
	});

	it('leaves out no column without saying so', async () => {
		const backup = await collectUserExport(await createFullUser());
		const [message] = backup.conversations[0].messages;
		const exported: Array<[string, Parameters<typeof getTableColumns>[0], object, string[]]> = [
			['profile', userProfiles, backup.profile, ['id']],
			['conversations', conversations, backup.conversations[0], ['userId']],
			['messages', messages, message, ['conversationId']],
			['memories', memories, backup.memories[0], ['userId']],
			['moodLogs', moodLogs, backup.moodLogs[0], ['userId']],
			['dailyReflections', dailyReflections, backup.dailyReflections[0], ['userId']],
			['weeklyReflections', weeklyReflections, backup.weeklyReflections[0], ['userId']],
			['dismissedPatterns', dismissedPatterns, backup.dismissedPatterns[0], ['userId']],
			['journalEntries', journalEntries, backup.journalEntries[0], ['userId']]
		];
		for (const [name, table, row, internal] of exported) {
			const missing = Object.keys(getTableColumns(table)).filter(
				(column) => !(column in row) && !internal.includes(column)
			);
			expect([name, missing]).toEqual([name, []]);
		}
	});

	it('merges only what is missing and leaves the rest as the user has it now', async () => {
		const userId = await createFullUser();
		const backup = await collectUserExport(userId);
		const [long, short] = backup.conversations;

		// Since the backup: one conversation gone, one shortened, one renamed, a memory reworded, a new
		// check-in, another reflection for the same day.
		await db.delete(conversations).where(eq(conversations.id, short.id));
		await db.delete(messages).where(eq(messages.id, long.messages[11].id));
		await db
			.update(conversations)
			.set({ title: 'My own title' })
			.where(eq(conversations.id, long.id));
		await db
			.update(memories)
			.set({ content: 'Mira is proud of her beans.' })
			.where(eq(memories.id, backup.memories[0].id));
		await db.insert(moodLogs).values({ userId, moodLabel: 'happy', moodScore: 4 });
		await db.delete(dailyReflections).where(eq(dailyReflections.userId, userId));
		await db
			.insert(dailyReflections)
			.values({ userId, date: '2026-10-01', moodSummary: 'Written again' });
		await db.update(userProfiles).set({ bio: 'Grows beans', occupation: null });

		const options = { mode: 'merge' } as const;
		const report = await restoreBackup(userId, backup, options);
		expect(added(report)).toEqual({ ...NONE, conversations: 1, messages: 2 });
		expect(report.sections.dailyReflections).toEqual({
			inBackup: 1,
			added: 0,
			kept: 0,
			different: 1,
			removed: 0
		});
		// The memory says something else now. The conversation has another title, and all its messages.
		expect(report.sections).toMatchObject({
			memories: { kept: 1, different: 1 },
			conversations: { kept: 0, different: 1 },
			messages: { kept: long.messages.length - 1, different: 0 }
		});

		const now = await collectUserExport(userId);
		expect(now.conversations.map(({ title }) => title)).toEqual(['My own title', null]);
		expect(now.conversations[0].messages).toEqual(long.messages);
		expect(now.memories.map(({ content }) => content)).toContain('Mira is proud of her beans.');
		expect(now.memories).toHaveLength(2);
		expect(now.moodLogs).toHaveLength(2);
		expect(now.dailyReflections[0].moodSummary).toBe('Written again');
		expect(now.profile).toMatchObject({ bio: 'Grows beans', occupation: 'Gardener' });
		// A second time there is nothing left to do.
		expect(added(await restoreBackup(userId, backup, options))).toEqual(NONE);
	});

	it('leaves a conversation alone that was edited or continued since', async () => {
		const userId = await createFullUser();
		const backup = await collectUserExport(userId);
		const [long] = backup.conversations;
		const texts = async () =>
			(await collectUserExport(userId)).conversations[0].messages.map(({ content }) => content);

		// An edit drops what came after; the new reply is not there yet.
		const dropped = long.messages.slice(3).map(({ id }) => id);
		await db.delete(messages).where(inArray(messages.id, dropped));
		await db
			.update(messages)
			.set({ content: 'Asked differently' })
			.where(eq(messages.id, long.messages[2].id));
		const edited = await texts();
		const report = await restoreBackup(userId, backup, { mode: 'merge' });
		expect(await texts()).toEqual(edited);
		// The first two and the short conversation are here. The rest is not, and the page has to say so.
		const short = backup.conversations[1].messages.length;
		expect(report.sections.messages).toMatchObject({
			added: 0,
			kept: 2 + short,
			different: long.messages.length - 2
		});

		// Another try at a reply: same question, another answer.
		await db
			.update(messages)
			.set({ content: long.messages[2].content })
			.where(eq(messages.id, long.messages[2].id));
		await db
			.insert(messages)
			.values({ conversationId: long.id, role: 'assistant', content: 'Another answer' });
		const continued = await texts();
		await restoreBackup(userId, backup, { mode: 'merge' });
		expect(await texts()).toEqual(continued);
	});

	it('puts a conversation that got newer messages where they belong in the list', async () => {
		const userId = await createFullUser();
		const backup = await collectUserExport(userId);
		const [long] = backup.conversations;
		await db.delete(messages).where(eq(messages.id, long.messages.at(-1)!.id));
		const earlier = new Date(Date.parse(long.updatedAt) - 60_000);
		await db.update(conversations).set({ updatedAt: earlier }).where(eq(conversations.id, long.id));
		await restoreBackup(userId, backup, { mode: 'merge' });
		expect((await collectUserExport(userId)).conversations[0].updatedAt).toBe(long.updatedAt);
	});

	it('brings back a memory whose message was edited away since', async () => {
		const userId = await createFullUser();
		const backup = await collectUserExport(userId);
		const learned = backup.memories.find(({ sourceMessageId }) => sourceMessageId)!;
		await db.delete(memories).where(eq(memories.id, learned.id));
		await db.delete(messages).where(eq(messages.id, learned.sourceMessageId!));
		// So that the backup leaves the conversation as it is.
		const { conversationId } = { conversationId: learned.sourceConversationId! };
		await db.insert(messages).values({ conversationId, role: 'user', content: 'Went on since' });

		const report = await restoreBackup(userId, backup, { mode: 'merge' });
		expect(report.sections.memories.added).toBe(1);
		const [back] = await db.select().from(memories).where(eq(memories.id, learned.id));
		expect(back).toMatchObject({ content: learned.content, sourceMessageId: null });
	});

	it('keeps a recap with the message it reaches to', async () => {
		const original = await createFullUser();
		const [{ id }] = (await collectUserExport(original)).conversations;
		const [through] = await db
			.select({ id: messages.id })
			.from(messages)
			.where(eq(messages.conversationId, id))
			.limit(1);
		await db
			.update(conversations)
			.set({ summary: 'About the tomatoes', summaryThroughMessageId: through.id })
			.where(eq(conversations.id, id));
		const backup = await collectUserExport(original);
		// The IDs are taken here, so everything gets another one.
		const other = await createUser('Other');
		await restoreBackup(other, backup, { mode: 'merge' });
		const [restored] = (await collectUserExport(other)).conversations;
		expect(restored.summary).toBe('About the tomatoes');
		const position = (conversation: typeof restored) =>
			conversation.messages.findIndex(
				(message) => message.id === conversation.summaryThroughMessageId
			);
		expect(position(restored)).toBe(position(backup.conversations[0]));
		expect(position(restored)).toBeGreaterThanOrEqual(0);

		// The same backup once more finds what it brought the first time.
		expect(added(await restoreBackup(other, backup, { mode: 'merge' }))).toEqual(NONE);
	});

	it('knows which message a reply answers, also under new IDs', async () => {
		const backup = await collectUserExport(await createFullUser());
		const [{ messages: said }] = backup.conversations;
		// Not an earlier message of this conversation, and not a reply.
		said[3].replyToId = said[8].id;
		said[4].replyToId = said[2].id;
		const other = await createFullUser();
		await restoreBackup(other, backup, { mode: 'replace' });
		const [{ messages: now }] = (await collectUserExport(other)).conversations;
		expect(now.slice(0, 6).map(({ replyToId }) => replyToId)).toEqual([
			null,
			now[0].id,
			null,
			null,
			null,
			now[4].id
		]);
	});

	it('does not believe a recap that says it reaches to a message of another conversation', async () => {
		const backup = await collectUserExport(await createFullUser());
		const [first] = backup.conversations;
		const elsewhere = {
			...structuredClone(first),
			id: randomUUID(),
			messages: [{ ...first.messages[0], id: randomUUID() }]
		};
		first.summary = 'About the tomatoes';
		first.summaryThroughMessageId = elsewhere.messages[0].id;
		const other = await createUser('Other');
		await restoreBackup(
			other,
			{ ...backup, conversations: [first, elsewhere] },
			{ mode: 'replace' }
		);
		const restored = (await collectUserExport(other)).conversations;
		expect(restored.map(({ summaryThroughMessageId }) => summaryThroughMessageId)).toEqual([
			null,
			null
		]);
	});

	it('leaves a conversation as it went on, also when its IDs belong to somebody else', async () => {
		const backup = await collectUserExport(await createFullUser());
		const other = await createUser('Other');
		await restoreBackup(other, backup, { mode: 'merge' });
		const long = (await collectUserExport(other)).conversations.find(
			({ messages: all }) => all.length > 1
		)!;
		await db.delete(messages).where(eq(messages.id, long.messages.at(-1)!.id));
		await db
			.update(messages)
			.set({ content: 'Edited since' })
			.where(eq(messages.id, long.messages[0].id));
		const report = await restoreBackup(other, backup, { mode: 'merge' });
		expect(added(report)).toEqual(NONE);
	});

	it('gives a conversation its built-in character back, also where nobody has met it', async () => {
		const mentor = await ensureBuiltinRow(db, 'mentor');
		const original = await createFullUser();
		await db
			.update(conversations)
			.set({ activeCharacterId: mentor })
			.where(eq(conversations.userId, original));
		const backup = await collectUserExport(original);
		await db.delete(users).where(eq(users.id, original));
		await db.delete(characterProfiles).where(eq(characterProfiles.id, mentor));

		const userId = await createUser('New');
		await restoreBackup(userId, backup, { mode: 'replace' });
		const { conversations: restored } = await collectUserExport(userId);
		expect(new Set(restored.map(({ characterTone }) => characterTone))).toEqual(
			new Set(['mentor'])
		);
	});

	it('refuses a character that could never answer', async () => {
		const backup = copy(await collectUserExport(await createFullUser()));
		backup.characters[0].traits.warmth = 0;
		expect(() => readBackup(backup)).toThrow('characters.0.traits.warmth');
	});

	it('does not overwrite a profile text that cannot be read at the moment', async () => {
		const userId = await createFullUser();
		const backup = await collectUserExport(userId);
		const unreadable = `v2.00000000.${'a'.repeat(16)}:${'b'.repeat(22)}:cccc`;
		await db.execute(sql`update user_profiles set bio = ${unreadable} where id = ${userId}`);
		await restoreBackup(userId, backup, { mode: 'merge' });
		const [row] = await db
			.select({ bio: sql<string>`${userProfiles.bio}` })
			.from(userProfiles)
			.where(eq(userProfiles.id, userId));
		expect(row.bio).toBe(unreadable);
	});

	it('does not turn "has not said yet" into a name', async () => {
		const nameless = await collectUserExport(await createUser('Local User'));
		expect(nameless.profile.name).toBe('');
		const userId = await createFullUser();
		await restoreBackup(userId, nameless, { mode: 'replace' });
		const [user] = await db.select().from(users).where(eq(users.id, userId));
		expect(user.displayName).toBe('Local User');
		expect((await collectUserExport(userId)).profile.name).toBe('');
	});

	it('lets one of two replacements win instead of adding them up', async () => {
		const [first, second] = [await createFullUser(), await createFullUser()];
		const [one, two] = [await collectUserExport(first), await collectUserExport(second)];
		await db.delete(users).where(inArray(users.id, [first, second]));
		const userId = await createUser('Impatient');
		await Promise.all(
			[one, two].map((backup) => restoreBackup(userId, backup, { mode: 'replace' }))
		);
		const now = await collectUserExport(userId);
		expect(now.conversations).toHaveLength(2);
		expect(now.moodLogs).toHaveLength(1);
	});

	it('does not add a memory twice when it was saved again under another ID', async () => {
		const backup = await collectUserExport(await createFullUser());
		const other = await createUser('Other');
		await db.insert(memories).values({
			userId: other,
			type: 'preference',
			title: 'Known',
			content: ' mira is proud of her TOMATOES. ',
			importance: 5,
			confidence: 0.9
		});
		const report = await restoreBackup(other, backup, { mode: 'merge' });
		expect(report.sections.memories).toMatchObject({ added: 1, kept: 1 });
	});

	it('replaces everything the user has', async () => {
		const backup = await collectUserExport(await createFullUser());
		const userId = await createUser('Second');
		const [old] = await db.insert(conversations).values({ userId, title: 'Will go' }).returning();
		await db.insert(messages).values({ conversationId: old.id, role: 'user', content: 'Gone' });
		await db.insert(moodLogs).values({ userId, moodLabel: 'sad', moodScore: -3 });

		const report = await restoreBackup(userId, backup, { mode: 'replace' });
		expect(report.sections.messages).toEqual({
			inBackup: 13,
			added: 13,
			kept: 0,
			different: 0,
			removed: 1
		});
		expect(report.sections.moodLogs.removed).toBe(1);
		const now = await collectUserExport(userId);
		expect(now.conversations.map(({ title }) => title)).toEqual(['Harvest', null]);
		expect(now.moodLogs).toHaveLength(1);
		expect(now.profile).toEqual(backup.profile);
	});

	it("neither touches nor reveals another user's data that has the same IDs", async () => {
		const owner = await createFullUser();
		const backup = await collectUserExport(owner);
		const stranger = await createUser('Stranger');
		const file = copy(backup);
		file.conversations[0].messages[0].content = 'Overwritten?';

		const report = await restoreBackup(stranger, file, { mode: 'replace' });
		expect(added(report)).toEqual(FULL);
		expect(contents(await collectUserExport(owner))).toEqual(contents(backup));

		const own = await collectUserExport(stranger);
		expect(own.conversations[0].id).not.toBe(backup.conversations[0].id);
		expect(own.conversations[0].messages.map(({ content }) => content)).toEqual(
			file.conversations[0].messages.map(({ content }) => content)
		);
		// References follow the new IDs.
		const memory = own.memories.find(({ title }) => title === 'Tomatoes')!;
		expect(memory.sourceConversationId).toBe(own.conversations[0].id);
		expect(memory.sourceMessageId).toBe(own.conversations[0].messages[0].id);
		expect(own.conversations[0].messages[1].rating?.type).toBe('helpful');
	});

	it('recognizes an ID however it is written', async () => {
		const owner = await createFullUser();
		const backup = await collectUserExport(owner);
		const file = JSON.parse(JSON.stringify(backup), (key, value: unknown) =>
			/id$/i.test(key) && typeof value === 'string' ? value.toUpperCase() : value
		) as unknown;
		const parsed = readBackup(file);
		parsed.conversations[0].messages.push({
			...parsed.conversations[0].messages[0],
			id: randomUUID(),
			content: 'Slipped in'
		});
		const stranger = await createUser('Stranger');
		await restoreBackup(stranger, parsed, { mode: 'merge' });
		expect(contents(await collectUserExport(owner))).toEqual(contents(backup));
		expect((await collectUserExport(stranger)).conversations).toHaveLength(2);
		expect(added(await restoreBackup(owner, readBackup(file), { mode: 'merge' }))).toEqual(NONE);
	});

	it('previews exactly what a restore does and changes nothing', async () => {
		const backup = await collectUserExport(await createFullUser());
		const userId = await createUser('Careful');
		await db.insert(moodLogs).values({ userId, moodLabel: 'okay', moodScore: 0 });
		const before = await collectUserExport(userId);

		for (const mode of ['merge', 'replace'] as const) {
			const preview = await restoreBackup(userId, backup, { mode, preview: true });
			expect(contents(await collectUserExport(userId))).toEqual(contents(before));
			if (mode === 'merge') continue;
			expect(await restoreBackup(userId, backup, { mode })).toEqual(preview);
		}
	});

	it('tells beforehand what it changes about the user, the emergency number above all', async () => {
		const backup = await collectUserExport(await createUser('Somebody else'));
		Object.assign(backup.profile, {
			bio: 'Written by somebody else',
			preferences: { localEmergencyNumber: '555 0100' }
		});
		const userId = await createUser('Careful');
		const preview = (mode: 'merge' | 'replace') =>
			restoreBackup(userId, backup, { mode, preview: true });
		expect(await preview('merge')).toMatchObject({ emergencyNumber: '555 0100' });
		expect((await preview('merge')).profile).toEqual(
			expect.arrayContaining(['bio', 'preferences'])
		);

		await getOrCreateProfile(userId);
		await updatePreferences(userId, { localEmergencyNumber: '112' });
		// What the user has set stays, unless they choose to replace everything.
		expect(await preview('merge')).toMatchObject({ emergencyNumber: null });
		expect(await preview('replace')).toMatchObject({ emergencyNumber: '555 0100' });
		backup.profile.preferences = {};
		expect(await preview('replace')).toMatchObject({ emergencyNumber: '' });

		await restoreBackup(userId, backup, { mode: 'replace' });
		expect((await preview('replace')).profile).toEqual([]);

		// Also the name others see, when the file has none.
		await db.update(users).set({ displayName: 'Mira' }).where(eq(users.id, userId));
		backup.profile.name = '';
		expect((await preview('replace')).profile).toContain('name');
	});

	it('changes nothing at all when it fails halfway', async () => {
		const backup = await collectUserExport(await createFullUser());
		const userId = await createUser('Unlucky');
		await db.insert(conversations).values({ userId, title: 'Still here' });
		const before = await collectUserExport(userId);

		// The last table fails, after everything else was replaced.
		const broken = copy(backup);
		broken.weeklyReflections[0].updatedAt = 'no date';
		await expect(restoreBackup(userId, broken, { mode: 'replace' })).rejects.toThrow();
		expect(contents(await collectUserExport(userId))).toEqual(contents(before));
	});

	it('restores a version 1 file and finds no character for an unknown one', async () => {
		const userId = await createUser('Early');
		await restoreBackup(userId, readBackup(copy(VERSION_1)), { mode: 'merge' });
		const now = await collectUserExport(userId);
		expect(now.conversations[0].activeCharacterId).toBeNull();
		expect(now.conversations[0].messages.map(({ content }) => content)).toEqual([
			'Hello',
			'Good evening'
		]);
	});

	it('handles a large library', async () => {
		const file = readBackup(copy(VERSION_1));
		const [conversation] = file.conversations;
		conversation.messages = Array.from({ length: 5_000 }, (_, index) => ({
			...conversation.messages[0],
			id: `60000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
			content: `Message ${index}`
		}));
		const userId = await createUser('Talkative');
		await restoreBackup(userId, file, { mode: 'merge' });
		const [restored] = (await collectUserExport(userId)).conversations;
		expect(restored.messages.map(({ content }) => content)).toEqual(
			conversation.messages.map(({ content }) => content)
		);
	}, 60_000);

	describe('over the API', () => {
		const post = async (body: unknown) => {
			const response = await importBackup(apiEvent('POST', '/api/import', body));
			return { status: response.status, body: await response.json() };
		};

		it('restores an encrypted download with its passphrase', async () => {
			await db.delete(users);
			const userId = await createFullUser();
			const before = await collectUserExport(userId);
			const download = await exportEncrypted(
				apiEvent('POST', '/api/export', { passphrase: PASSPHRASE })
			);
			expect(download.headers.get('content-disposition')).toMatch(
				/^attachment; filename="moonday-backup-\d{4}-\d{2}-\d{2}\.encrypted\.json"$/
			);
			const text = await download.text();
			for (const word of ['Mira', 'Harvest', 'conversations', PASSPHRASE]) {
				expect(text).not.toContain(word);
			}
			const backup = JSON.parse(text);
			await db.delete(conversations).where(eq(conversations.userId, userId));

			const request = { backup, mode: 'merge', preview: false };
			expect(await post(request)).toMatchObject({
				status: 400,
				body: { error: { code: 'PASSPHRASE_REQUIRED' } }
			});
			expect(await post({ ...request, passphrase: 'not the passphrase' })).toMatchObject({
				status: 400,
				body: { error: { code: 'WRONG_PASSPHRASE' } }
			});
			const restored = await post({ ...request, passphrase: PASSPHRASE });
			expect(restored).toMatchObject({
				status: 200,
				body: { sections: { conversations: { added: 2 } }, unreadable: 0 }
			});
			expect((await collectUserExport(userId)).conversations).toEqual(before.conversations);
		});

		it('refuses a short passphrase and explains a file it cannot use', async () => {
			const short = await exportEncrypted(apiEvent('POST', '/api/export', { passphrase: 'short' }));
			expect(short.status).toBe(400);
			for (const [backup, code] of [
				[{ hello: 1 }, 'BACKUP_NOT_A_BACKUP'],
				[{ app: { name: 'MOONDAY', schemaVersion: 99 } }, 'BACKUP_NEWER_VERSION'],
				[{ app: { name: 'MOONDAY', schemaVersion: 2 } }, 'BACKUP_INVALID']
			]) {
				expect(await post({ backup, mode: 'merge', preview: true })).toMatchObject({
					status: 400,
					body: { error: { code } }
				});
			}
		});
	});
});
