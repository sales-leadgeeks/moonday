import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = resolve('scripts/setup.ts');

describe('bun run setup', () => {
	let folder: string;
	const env = { ...process.env };
	delete env.ENCRYPTION_KEY;

	const bun = (...args: string[]) =>
		execFileSync('bun', args, { cwd: folder, env, encoding: 'utf8', stdio: 'pipe' });
	const file = () => readFileSync(join(folder, '.env'), 'utf8');
	/** What the application would get, according to Bun itself. */
	const loadedKey = () => bun('-e', 'console.log(process.env.ENCRYPTION_KEY ?? "")').trim();

	beforeEach(() => {
		folder = mkdtempSync(join(tmpdir(), 'moonday-setup-'));
		writeFileSync(join(folder, '.env.example'), readFileSync('.env.example'));
	});
	afterEach(() => rmSync(folder, { recursive: true, force: true }));

	it('creates a private file with a usable key', () => {
		bun(SCRIPT);
		const key = loadedKey();
		expect(Buffer.byteLength(key)).toBe(32);
		expect(statSync(join(folder, '.env')).mode & 0o777).toBe(0o600);
		const first = file();
		expect(bun(SCRIPT)).toContain('nothing was changed');
		expect(file()).toBe(first);
		// Nobody has the key of somebody else.
		rmSync(join(folder, '.env'));
		bun(SCRIPT);
		expect(loadedKey()).not.toBe(key);
	});

	it.each([
		'ENCRYPTION_KEY=existing-key-0123456789-01234567',
		'export ENCRYPTION_KEY="existing-key-0123456789-01234567"',
		"ENCRYPTION_KEY = 'existing-key-0123456789-01234567'",
		'  ENCRYPTION_KEY=existing-key-0123456789-01234567 # the real one',
		'ENCRYPTION_KEY=\nENCRYPTION_KEY=existing-key-0123456789-01234567'
	])('never touches a key that is there: %s', (line) => {
		writeFileSync(join(folder, '.env'), `DATABASE_URL=x\n${line}\n`);
		bun(SCRIPT);
		expect(file()).toBe(`DATABASE_URL=x\n${line}\n`);
		expect(loadedKey()).toBe('existing-key-0123456789-01234567');
	});

	it.each(['ENCRYPTION_KEY=', 'export ENCRYPTION_KEY="" # fill in', '# ENCRYPTION_KEY=old', ''])(
		'fills in a key that is missing and keeps the rest: %s',
		(line) => {
			writeFileSync(join(folder, '.env'), `DATABASE_URL=x\n${line}\nLAST=1\n`);
			bun(SCRIPT);
			expect(Buffer.byteLength(loadedKey())).toBe(32);
			expect(file()).toMatch(/^DATABASE_URL=x$/m);
			expect(file()).toMatch(/^LAST=1$/m);
		}
	);
});
