import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/** `moonday` is on the PATH, so it is typed in directories with settings and code of other programs. */
describe('moonday, typed somewhere else', () => {
	let root: string;
	let elsewhere: string;
	beforeAll(() => {
		root = realpathSync(mkdtempSync(join(tmpdir(), 'moonday-launcher-')));
		elsewhere = join(root, 'another project');
		mkdirSync(elsewhere);
		mkdirSync(join(root, 'bin'));
		writeFileSync(
			join(elsewhere, '.env'),
			'DEFAULT_AI_PROVIDER=claude\nDEFAULT_AI_MODEL=model-of-somebody-else\nMOONDAY_LOCAL_ONLY=false\n'
		);
		writeFileSync(join(elsewhere, 'bunfig.toml'), 'preload = ["./theirs.ts"]\n');
		writeFileSync(join(elsewhere, 'theirs.ts'), 'console.log("code of another project");\n');
		// As `bun link` does it: a link to a link.
		symlinkSync(resolve('bin/moonday'), join(root, 'first'));
		symlinkSync('../first', join(root, 'bin', 'moonday'));
	});
	afterAll(() => rmSync(root, { recursive: true, force: true }));

	const environment = {
		PATH: process.env.PATH,
		HOME: process.env.HOME,
		DATABASE_URL: 'pglite:memory',
		ENCRYPTION_KEY: 'abcdefghijklmnopqrstuvwxyz123456',
		GROQ_API_KEY: 'invented',
		MOONDAY_LOCAL_ONLY: 'true'
	};
	const run = (command: string, ...args: string[]) =>
		spawnSync(command, args, {
			cwd: elsewhere,
			input: '',
			encoding: 'utf8',
			timeout: 60_000,
			env: environment
		});

	it('takes its settings from its own directory, and runs no code from this one', () => {
		const { stdout, stderr, status } = run(join(root, 'bin', 'moonday'), 'model');
		expect(stderr).not.toContain('Error');
		expect(status).toBe(0);
		expect(stdout).not.toContain('model-of-somebody-else');
		expect(stdout).not.toContain('code of another project');
	}, 70_000);

	it('does nothing at all when it is started past the launcher', () => {
		const { stdout, stderr, status } = run('bun', resolve('src/cli/moonday.ts'), 'model');
		expect(status).toBe(1);
		expect(stderr).toContain('bun link');
		expect(stdout).not.toContain('configured default');
	}, 70_000);
});
