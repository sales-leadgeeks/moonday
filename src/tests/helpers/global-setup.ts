import { env } from '$env/dynamic/private';
import { assertSafeDatabase, TEST_DB_NAME } from '../../lib/server/db/db-guard';
import { probeDatabase } from './probe-database';
import { emptyTheTestDatabase } from './empty-database';

/**
 * Runs once in the main process, before any test file.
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

	const found = await probeDatabase();
	if (found === 'empty') {
		throw new Error(
			'The database in DATABASE_URL has no tables yet. Run `MIGRATION_DATABASE_URL= bun run db:migrate` with the same DATABASE_URL first.'
		);
	}
	if (found) {
		await emptyTheTestDatabase();
		return;
	}

	// The default is a database in memory, which is always there. Whoever named another one wants it tested, and suites
	// that are skipped would look like suites that passed.
	throw new Error(
		'The database in DATABASE_URL does not answer. Start it (`bun run db:up`), or leave DATABASE_URL out to use one in memory.'
	);
}
