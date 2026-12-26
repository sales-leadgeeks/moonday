import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parseArgs } from '../cli/args';
import { askedFor, supportLines } from '../cli/support';

describe('help in the terminal', () => {
	it('says all that the card says', () => {
		const lines = supportLines({ category: 'threatened', language: 'en' });
		expect(lines).toContain('That is not your fault');
		expect(lines).toContain('Nobody reads along and nobody has been told');
		expect(supportLines({ category: 'self', language: 'id' })).toContain('findahelpline.com');
	});

	it('is there when somebody asks, in the language of the terminal', () => {
		expect(parseArgs(['support'])).toMatchObject({ command: 'support' });
		expect(askedFor({ LANG: 'id_ID.UTF-8' })).toEqual({ category: 'anyone', language: 'id' });
		expect(askedFor({ LANG: 'en_GB.UTF-8', LC_ALL: '' }).language).toBe('en');
	});

	/** As while the web app is running: the embedded database belongs to one process. */
	describe('when the database cannot be opened', () => {
		let folder: string;
		beforeAll(() => {
			folder = mkdtempSync(join(tmpdir(), 'moonday-cli-'));
			writeFileSync(join(folder, 'db.lock'), JSON.stringify({ pid: process.pid }));
		});
		afterAll(() => rmSync(folder, { recursive: true, force: true }));
		const run = (...args: string[]) => runWith('', ...args);
		const runWith = (input: string, ...args: string[]) =>
			spawnSync('bun', ['src/cli/moonday.ts', ...args], {
				input,
				encoding: 'utf8',
				timeout: 40_000,
				env: {
					...process.env,
					NODE_ENV: 'development',
					VITEST: '',
					TZ: 'Asia/Jakarta',
					LANG: 'en_US.UTF-8',
					DATABASE_URL: `pglite:${join(folder, 'db')}`,
					ENCRYPTION_KEY: 'abcdefghijklmnopqrstuvwxyz123456',
					GROQ_API_KEY: '',
					MOONDAY_LOCAL_ONLY: 'true'
				}
			});

		it('still shows the card, and only for words that need it', { timeout: 120_000 }, () => {
			for (const args of [
				['I want to kill myself'],
				['mood', 'sad', 'aku mau bunuh diri'],
				['goals', 'add', 'I want to end my life by Friday']
			]) {
				const { status, stderr } = run(...args);
				expect(stderr, args.join(' ')).toContain('findahelpline.com');
				expect(stderr).toContain('119');
				expect(status).not.toBe(0);
			}
			expect(runWith('aku mau bunuh diri\n', '-').stderr).toContain('findahelpline.com');
			// Without a question there is nobody to ask, and the words were said all the same.
			expect(runWith('aku mau bunuh diri\n').stderr).toContain('findahelpline.com');
			const support = run('support');
			expect(support.stdout).toContain('There are people you can reach now');
			expect(support).toMatchObject({ status: 0, stderr: '' });
			expect(run('mood', 'calm', 'soup').stderr).not.toContain('findahelpline.com');
		});
	});
});
