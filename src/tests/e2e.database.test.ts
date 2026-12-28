import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { e2eDatabaseUrl } from '../../e2e/helpers/database';

describe('what may empty a database', () => {
	it('is kept away from the one somebody uses', () => {
		const chosen = (DATABASE_URL?: string, CI?: string) => e2eDatabaseUrl({ DATABASE_URL, CI });
		expect(chosen()).toBe('pglite:./.pglite/e2e');
		// What `.env` holds after `bun run setup`, and a server with a real diary.
		expect(chosen('pglite:./.pglite/dev')).toBe('pglite:./.pglite/e2e');
		expect(chosen('postgres://moonday@localhost:5433/moonday')).toBe('pglite:./.pglite/e2e');
		expect(chosen('postgres://moonday@localhost/moonday_test')).toMatch(/moonday_test$/);
		expect(chosen('pglite:./.pglite/e2e-5181')).toBe('pglite:./.pglite/e2e-5181');
		// Not in CI either: somebody may set that by hand.
		expect(chosen('postgres://moonday@localhost/moonday', 'true')).toBe('pglite:./.pglite/e2e');
	});

	it('asks before it resets the database of the README', () => {
		const folder = mkdtempSync(join(tmpdir(), 'moonday-reset-'));
		const reset = (...options: string[]) =>
			spawnSync(
				'bun',
				['--preload', './src/cli/env-shim.ts', 'src/lib/server/db/reset.ts', ...options],
				{
					env: { ...process.env, CI: '', DATABASE_URL: `pglite:${join(folder, 'dev')}` },
					encoding: 'utf8'
				}
			);
		try {
			const refused = reset();
			expect(refused.status).toBe(1);
			expect(refused.stderr).toMatch(/deletes every conversation[\s\S]*--yes/);
			expect(reset('--yes').stdout).toContain('Reset and seed complete.');
		} finally {
			rmSync(folder, { recursive: true });
		}
	}, 30_000);
});
