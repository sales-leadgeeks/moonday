import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, it } from 'vitest';

/**
 * `bun run db:encrypt -- --check` as somebody runs it after bringing a backup back (`docs/backup.md`): what it prints, and
 * above all how it exits. On a database in files of its own.
 */
const KEYS = { old: 'old-key-0123456789-0123456789-ab', new: 'new-key-0123456789-0123456789-cd' };
const folder = mkdtempSync(join(tmpdir(), 'moonday-encrypt-'));

function run(args: string[], environment: Record<string, string> = {}) {
	const { status, stdout, stderr } = spawnSync('bun', args, {
		encoding: 'utf8',
		env: {
			PATH: process.env.PATH,
			HOME: process.env.HOME,
			DATABASE_URL: `pglite:${join(folder, 'db')}`,
			ENCRYPTION_KEY: KEYS.old,
			...environment
		}
	});
	return { status, said: stdout + stderr };
}
const encrypt = (environment = {}, ...args: string[]) =>
	run(['src/lib/server/db/encrypt-command.ts', ...args], environment);

/** PGlite breaks off in its own machine code now and then under Bun 1.3.5. That says nothing about what is tested here. */
const BROKE_OFF = /RuntimeError: (?:Unreachable code|Out of bounds)/;

beforeAll(() => {
	const prepare = () =>
		run([
			'-e',
			`await import('./src/cli/env-shim');
		const { closeDatabase, db } = await import('./src/lib/server/db/client');
		const { users, userProfiles } = await import('./src/lib/server/db/schema');
		const [{ id }] = await db.insert(users).values({ displayName: 'Invented' }).returning();
		await db.insert(userProfiles).values({ id, name: 'Invented', bio: 'Grows tomatoes' });
		await closeDatabase();`
		]);
	let made = prepare();
	if (BROKE_OFF.test(made.said)) {
		rmSync(folder, { recursive: true, force: true });
		mkdirSync(folder);
		made = prepare();
	}
	if (made.status !== 0) throw new Error(made.said);
}, 120_000);
afterAll(() => rmSync(folder, { recursive: true, force: true }));

it('exits with an error only when something cannot be read, and never repeats what it reads', () => {
	const fine = encrypt({}, '--check');
	expect(fine).toMatchObject({ status: 0 });
	expect(fine.said).toMatch(/[1-9]\d* values are up to date, 0 are not/);

	const wrongKey = encrypt({ ENCRYPTION_KEY: KEYS.new }, '--check');
	expect(wrongKey).toMatchObject({ status: 1 });
	expect(wrongKey.said).toContain('cannot be read with ENCRYPTION_KEY');

	// It would put what is readable under a key that opens nothing else.
	const damaging = encrypt({ ENCRYPTION_KEY: KEYS.new });
	expect(damaging).toMatchObject({ status: 1, said: expect.stringContaining('Encryption failed') });
	expect(encrypt({}, '--check')).toMatchObject({ status: 0, said: fine.said });

	const rotating = { ENCRYPTION_KEY: KEYS.new, ENCRYPTION_KEY_PREVIOUS: KEYS.old };
	expect(encrypt(rotating, '--check')).toMatchObject({
		status: 0,
		said: expect.stringContaining('Run `bun run db:encrypt`')
	});
	expect(encrypt(rotating)).toMatchObject({ status: 0 });
	// The old key is not needed any more.
	expect(encrypt({ ENCRYPTION_KEY: KEYS.new }, '--check')).toMatchObject({ status: 0 });

	const nowhere = encrypt({ DATABASE_URL: `pglite:${join(folder, 'mistyped')}` }, '--check');
	expect(nowhere).toMatchObject({ status: 1, said: expect.stringContaining('no database at') });
	for (const { said } of [fine, wrongKey, nowhere]) expect(said).not.toContain('tomatoes');
}, 180_000);
