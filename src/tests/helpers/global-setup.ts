import { env } from '$env/dynamic/private';
import { assertSafeDatabase, TEST_DB_NAME } from '../../lib/server/db/db-guard';
import { probeDatabase } from './probe-database';

/**
 * Runs once in the main process, before any test file. Vitest isolates the module
 * registry per file, so this is the only place a one-off notice can be emitted —
 * and console.* is intercepted at module scope, hence the direct stderr write.
 */
export default async function setup() {
	// `vite.config.ts` has already put a database in memory in the place of any other than a test database.
	// This is the second lock on the same door.
	assertSafeDatabase(env.DATABASE_URL || process.env.DATABASE_URL, {
		allow: TEST_DB_NAME,
		env: process.env,
		exemptInCi: true,
		purpose: 'the test suite'
	});

	if (await probeDatabase()) return;

	process.stderr.write(
		'\n  The database is not reachable at DATABASE_URL.' +
			'\n  Database-backed suites are being SKIPPED — start Postgres with `bun run db:up`,' +
			'\n  or use `DATABASE_URL=pglite:memory`.\n\n'
	);
}
