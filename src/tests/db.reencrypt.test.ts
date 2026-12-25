import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createCipheriv, randomBytes } from 'node:crypto';
import { databaseAvailable } from './helpers/database';
import { createScratchDatabase, type ScratchDatabase } from './helpers/scratch-database';
import { RELEASE_0010_INSERTS } from './helpers/release-0010-data';
import { DEFAULT_MIGRATIONS_FOLDER } from '../lib/server/db/migrate';
import { decrypt, encrypt, inspect, setTestKeyOverride } from '../lib/server/db/encryption';
import { encryptedColumns, reencryptAll, type ColumnReport } from '../lib/server/db/reencrypt';
import { encryptReadableRest } from '../lib/server/db/readable-rest';
import { conversations, messages, moodLogs, userProfiles, users } from '../lib/server/db/schema';

const OLD_KEY = 'old-key-0123456789-0123456789-ab';
const NEW_KEY = 'new-key-0123456789-0123456789-cd';

/** What releases before the versioned format wrote. */
function legacyEncrypt(text: string, key: string): string {
	const iv = randomBytes(12);
	const cipher = createCipheriv('aes-256-gcm', Buffer.from(key), iv);
	const data = cipher.update(text, 'utf8', 'hex') + cipher.final('hex');
	return `${iv.toString('hex')}:${cipher.getAuthTag().toString('hex')}:${data}`;
}

const sum = (reports: ColumnReport[], key: keyof Omit<ColumnReport, 'name'>) =>
	reports.reduce((total, report) => total + report[key], 0);

describe('stored value formats', () => {
	afterEach(() => setTestKeyOverride(null));

	it('reads legacy ciphertext, previous-key values and plain text', () => {
		setTestKeyOverride(OLD_KEY);
		const underOldKey = encrypt('moved');
		setTestKeyOverride(NEW_KEY, OLD_KEY);
		expect(inspect(encrypt('now'))).toEqual({ text: 'now', protection: 'current' });
		expect(inspect(underOldKey)).toEqual({ text: 'moved', protection: 'previous_key' });
		expect(inspect(legacyEncrypt('older', NEW_KEY)).protection).toBe('legacy_format');
		expect(inspect(legacyEncrypt('oldest', OLD_KEY))).toEqual({
			text: 'oldest',
			protection: 'previous_key'
		});
		expect(inspect('Dear diary: a: b')).toEqual({
			text: 'Dear diary: a: b',
			protection: 'plaintext'
		});
	});

	it('says that the key is unknown rather than returning something wrong', () => {
		setTestKeyOverride(OLD_KEY);
		const value = encrypt('private');
		setTestKeyOverride(NEW_KEY);
		expect(() => decrypt(value)).toThrow(expect.objectContaining({ reason: 'unknown_key' }));
		expect(() => decrypt(value.slice(0, -1).replace(/:[^:]*$/, ''))).toThrow(
			expect.objectContaining({ code: 'DECRYPTION_FAILED' })
		);
	});

	it('does not reveal the key or repeat itself', () => {
		setTestKeyOverride(NEW_KEY);
		const value = encrypt('same');
		expect(value).not.toContain(NEW_KEY);
		expect(encrypt('same')).not.toBe(value);
	});

	it('covers every column that holds personal text', () => {
		expect(encryptedColumns().map(({ name }) => name)).toEqual([
			'users.display_name',
			'user_profiles.name',
			'user_profiles.bio',
			'user_profiles.occupation',
			'character_profiles.name',
			'character_profiles.description',
			'character_profiles.system_prompt',
			'conversations.title',
			'conversations.summary',
			'messages.content',
			'mood_logs.note',
			'memories.title',
			'memories.content',
			'daily_reflections.mood_summary',
			'daily_reflections.emotional_summary',
			'daily_reflections.important_events',
			'daily_reflections.suggested_focus',
			'weekly_reflections.summary',
			'weekly_reflections.what_helped',
			'weekly_reflections.what_felt_heavy',
			'weekly_reflections.suggested_focus',
			'weekly_reflections.correction',
			'journal_entries.title',
			'journal_entries.content',
			'dismissed_patterns.pattern'
		]);
	});
});

describe.skipIf(!databaseAvailable)('db:encrypt', () => {
	let database: ScratchDatabase;

	beforeAll(async () => {
		database = await createScratchDatabase();
		await database.handle.migrate(DEFAULT_MIGRATIONS_FOLDER);
	}, 120_000);
	afterEach(async () => {
		setTestKeyOverride(null);
		await database.rows('truncate users, character_profiles, ai_provider_logs cascade');
	});
	afterAll(() => database.drop());

	const readEverything = async () => ({
		users: await database.handle.db.select().from(users),
		profiles: await database.handle.db.select().from(userProfiles),
		conversations: await database.handle.db.select().from(conversations),
		messages: await database.handle.db.select().from(messages).orderBy(messages.id),
		moods: await database.handle.db.select().from(moodLogs)
	});

	it('encrypts what release 0010 stored readable, changes no text, and is done after one pass', async () => {
		setTestKeyOverride(NEW_KEY);
		for (const insert of RELEASE_0010_INSERTS) await database.rows(insert);
		const before = await readEverything();

		const checked = await reencryptAll(database.handle.db, { check: true });
		expect(sum(checked, 'plaintext')).toBeGreaterThan(15);
		expect(await database.rows('select note from mood_logs')).toEqual([{ note: 'Slept well' }]);

		await reencryptAll(database.handle.db);
		expect(await readEverything()).toEqual(before);
		const dump = JSON.stringify([
			await database.rows('select * from user_profiles'),
			await database.rows('select * from conversations'),
			await database.rows('select * from mood_logs'),
			await database.rows('select * from memories'),
			await database.rows('select * from daily_reflections'),
			await database.rows('select * from weekly_reflections')
		]);
		for (const text of ['Gardener', 'quiet evening', 'Slept well', 'tomatoes', 'Late nights']) {
			expect(dump).not.toContain(text);
		}

		const again = await reencryptAll(database.handle.db);
		expect(sum(again, 'current')).toBe(sum(checked, 'plaintext'));
		expect(sum(again, 'plaintext')).toBe(0);
	});

	it('is done by itself for whoever only starts the new release, also after an interruption', async () => {
		setTestKeyOverride(NEW_KEY);
		for (const insert of RELEASE_0010_INSERTS) await database.rows(insert);
		const before = await readEverything();
		// Stopped in the middle, last time.
		await reencryptAll(database.handle.db, {
			batchSize: 1,
			onBatch: () => {
				throw new Error('stopped');
			}
		}).catch(() => {});
		const plain = sum(await reencryptAll(database.handle.db, { check: true }), 'plaintext');
		expect(plain).toBeGreaterThan(15);

		expect(await encryptReadableRest(database.handle.db)).toBe(plain);
		expect(await readEverything()).toEqual(before);
		expect(await encryptReadableRest(database.handle.db)).toBe(0);
	});

	async function seedMessages(count: number) {
		const [user] = await database.handle.db
			.insert(users)
			.values({ displayName: 'Rotating' })
			.returning();
		const [conversation] = await database.handle.db
			.insert(conversations)
			.values({ userId: user.id, title: 'Rotation' })
			.returning();
		await database.handle.db.insert(messages).values(
			Array.from({ length: count }, (_, index) => ({
				conversationId: conversation.id,
				role: 'user',
				content: `Message ${index}`
			}))
		);
	}

	it('finishes a key rotation that was interrupted, with both keys readable meanwhile', async () => {
		setTestKeyOverride(OLD_KEY);
		await seedMessages(25);
		const before = await readEverything();

		setTestKeyOverride(NEW_KEY, OLD_KEY);
		await expect(
			reencryptAll(database.handle.db, {
				batchSize: 10,
				onBatch: ({ name }) => {
					if (name === 'messages.content') throw new Error('power cut');
				}
			})
		).rejects.toThrow('power cut');
		const halfway = await reencryptAll(database.handle.db, { check: true });
		expect(sum(halfway, 'current')).toBeGreaterThan(0);
		expect(sum(halfway, 'previous_key')).toBeGreaterThan(0);
		// The application keeps working in between.
		expect(await readEverything()).toEqual(before);

		await reencryptAll(database.handle.db, { batchSize: 10 });
		setTestKeyOverride(NEW_KEY);
		expect(await readEverything()).toEqual(before);
	});

	it('leaves values it cannot read alone and counts them', async () => {
		setTestKeyOverride(OLD_KEY);
		await seedMessages(3);
		const stored = await database.rows('select id, content from messages order by id');

		setTestKeyOverride(NEW_KEY);
		const reports = await reencryptAll(database.handle.db);
		expect(sum(reports, 'unreadable')).toBe(5);
		expect(await database.rows('select id, content from messages order by id')).toEqual(stored);
	});

	it('does not overwrite a value that changes while it runs', async () => {
		setTestKeyOverride(NEW_KEY);
		await seedMessages(1);
		await database.rows(`update messages set content = 'typed before encryption'`);
		const { db } = database.handle;
		const update = db.update.bind(db);
		// Another request edits the message between our read and our write.
		const spy = vi.spyOn(db, 'update').mockImplementationOnce(((table: typeof messages) => {
			const builder = update(table);
			const set = builder.set.bind(builder);
			builder.set = ((values: never) => {
				const query = set(values);
				const where = query.where.bind(query);
				query.where = ((condition: never) => ({
					then: (resolve: () => void, reject: () => void) =>
						database
							.rows(`update messages set content = 'edited meanwhile'`)
							.then(() => where(condition))
							.then(resolve, reject)
				})) as never;
				return query;
			}) as never;
			return builder;
		}) as never);
		await reencryptAll(db);
		spy.mockRestore();
		expect(await database.rows('select content from messages')).toEqual([
			{ content: 'edited meanwhile' }
		]);
	});
});

describe.skipIf(!databaseAvailable)('startup key check', () => {
	afterEach(() => {
		setTestKeyOverride(null);
		vi.doUnmock('../lib/server/db/client');
		vi.resetModules();
	});

	it('refuses a key that does not open the stored data, and accepts it as the previous one', async () => {
		const database = await createScratchDatabase();
		try {
			await database.handle.migrate(DEFAULT_MIGRATIONS_FOLDER);
			vi.resetModules();
			vi.doMock('../lib/server/db/client', () => ({ db: database.handle.db }));
			const encryption = await import('../lib/server/db/encryption');
			const { assertKeyMatchesData } = await import('../lib/server/db/key-check');

			encryption.setTestKeyOverride(OLD_KEY);
			await expect(assertKeyMatchesData()).resolves.toBeUndefined();
			for (const insert of RELEASE_0010_INSERTS.slice(0, 4)) await database.rows(insert);
			await database.rows(`update conversations set title = '${encryption.encrypt('Mine')}'`);
			await expect(assertKeyMatchesData()).resolves.toBeUndefined();

			encryption.setTestKeyOverride(NEW_KEY);
			await expect(assertKeyMatchesData()).rejects.toThrow('Restore the key');
			encryption.setTestKeyOverride(NEW_KEY, OLD_KEY);
			await expect(assertKeyMatchesData()).resolves.toBeUndefined();
		} finally {
			await database.drop();
		}
	}, 120_000);

	it('does not mistake a damaged value for a wrong key, wherever it is stored', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const database = await createScratchDatabase();
		try {
			await database.handle.migrate(DEFAULT_MIGRATIONS_FOLDER);
			vi.resetModules();
			vi.doMock('../lib/server/db/client', () => ({ db: database.handle.db }));
			const encryption = await import('../lib/server/db/encryption');
			const { assertKeyMatchesData } = await import('../lib/server/db/key-check');

			encryption.setTestKeyOverride(OLD_KEY);
			const lost = encryption.encrypt('lost');
			encryption.setTestKeyOverride(NEW_KEY);
			// The damaged one is first by position and by ID; only the good one is under this key.
			await database.rows(
				`insert into users (id, display_name) values ('00000000-0000-4000-8000-000000000001', '${lost}')`
			);
			await expect(assertKeyMatchesData()).rejects.toThrow('Restore the key');
			await database.rows(
				`insert into users (display_name) values ('${encryption.encrypt('fine')}')`
			);
			await expect(assertKeyMatchesData()).resolves.toBeUndefined();

			// The application shows the rest and a placeholder.
			setTestKeyOverride(NEW_KEY);
			const names = (await database.handle.db.select().from(users)).map((user) => user.displayName);
			expect(names.sort()).toEqual([encryption.UNREADABLE_TEXT, 'fine']);
		} finally {
			warn.mockRestore();
			await database.drop();
		}
	}, 120_000);

	it('makes up for a check that was not possible at startup', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.resetModules();
		const rows = { fail: true, raw: '' };
		const limit = async () => {
			if (rows.fail) throw new Error('connect ECONNREFUSED');
			return [{ raw: rows.raw }];
		};
		const chain = { from: () => chain, where: () => chain, orderBy: () => chain, limit };
		vi.doMock('../lib/server/db/client', () => ({
			db: { select: () => chain, execute: limit }
		}));
		const encryption = await import('../lib/server/db/encryption');
		const { ensureKeyMatchesData } = await import('../lib/server/db/key-check');
		encryption.setTestKeyOverride(OLD_KEY);
		rows.raw = encryption.encrypt('Mine');
		encryption.setTestKeyOverride(NEW_KEY);
		await expect(ensureKeyMatchesData()).resolves.toBeUndefined();
		rows.fail = false;
		await expect(ensureKeyMatchesData()).rejects.toThrow('Restore the key');
		warn.mockRestore();
	});

	it('lets the server start while the database cannot be reached', async () => {
		vi.resetModules();
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.doMock('../lib/server/db/client', () => ({
			db: {
				execute: async () => {
					throw new Error('connect ECONNREFUSED');
				}
			}
		}));
		const { assertKeyMatchesData } = await import('../lib/server/db/key-check');
		await expect(assertKeyMatchesData()).resolves.toBeUndefined();
	});
});
