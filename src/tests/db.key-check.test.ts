import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import { ensureBuiltinRow } from '../lib/server/characters/rows';
import { closeDatabase, databaseKind, db } from '../lib/server/db/client';
import { encrypt, setTestKeyOverride } from '../lib/server/db/encryption';
import { assertKeyMatchesData, isKeyVerified } from '../lib/server/db/key-check';
import { deleteUser } from '../lib/server/db/queries/user-data';
import { lookAfterReadableRest } from '../lib/server/db/readable-rest';
import { characterProfiles, moodLogs, users } from '../lib/server/db/schema';

const RIGHT = 'abcdefghijklmnopqrstuvwxyz123456';
const WRONG = 'the-key-of-a-different-moonday!!';

/** In the order they stand here: a key that is known to be right stays so for as long as the process runs. */
describe.skipIf(!databaseAvailable)('the key and what an old release stored readable', () => {
	let userId: string;
	const note = async () => {
		const [row] = await db
			.select({ raw: sql<string>`${moodLogs.note}` })
			.from(moodLogs)
			.where(eq(moodLogs.userId, userId));
		return row.raw;
	};
	/** As before a migration, or for a role without the right to read it. */
	const withoutAColumn = async (work: () => Promise<void>) => {
		await db.execute(sql`alter table dismissed_patterns rename column pattern to not_yet`);
		try {
			await work();
		} finally {
			await db.execute(sql`alter table dismissed_patterns rename column not_yet to pattern`);
		}
	};

	beforeEach(async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.spyOn(console, 'info').mockImplementation(() => {});
		// Also what other suites left: it would give the wrong key away.
		await db.delete(users);
		await db.delete(characterProfiles);
		userId = crypto.randomUUID();
		await db.execute(sql`insert into users (id, display_name) values (${userId}, 'Old Reader')`);
		await db.execute(
			sql`insert into mood_logs (user_id, mood_label, mood_score, note) values (${userId}, 'calm', 2, 'readable')`
		);
	});
	afterEach(() => {
		setTestKeyOverride(null);
		vi.restoreAllMocks();
	});
	afterAll(async () => {
		await db.delete(users);
		await closeDatabase();
	});

	it('changes nothing while it is not known whether the key is right', async () => {
		setTestKeyOverride(WRONG);
		await withoutAColumn(async () => {
			await assertKeyMatchesData();
			expect(isKeyVerified()).toBe(false);
			await lookAfterReadableRest();
			expect(await note()).toBe('readable');
		});
	});

	it('refuses a wrong key also when part of the data cannot be looked at', async () => {
		setTestKeyOverride(RIGHT);
		await db.execute(sql`update users set display_name = ${encrypt('Old Reader')}`);
		setTestKeyOverride(WRONG);
		await withoutAColumn(async () => {
			await expect(assertKeyMatchesData()).rejects.toThrow('ENCRYPTION_KEY does not open the data');
		});
		await lookAfterReadableRest();
		expect(await note()).toBe('readable');
	});

	it('keeps nothing under the old key once everything was deleted', async () => {
		setTestKeyOverride(RIGHT);
		await ensureBuiltinRow(db, 'friendly');
		expect(await db.$count(characterProfiles)).toBeGreaterThan(0);
		await deleteUser(userId);
		expect(await db.$count(characterProfiles)).toBe(0);
	});

	it('encrypts the rest in a file of its own, and leaves a server to its commands', async () => {
		setTestKeyOverride(RIGHT);
		await assertKeyMatchesData();
		expect(isKeyVerified()).toBe(true);
		await lookAfterReadableRest();
		if (databaseKind === 'pglite') expect(await note()).toMatch(/^v2\./);
		else expect(await note()).toBe('readable');
	});
});
