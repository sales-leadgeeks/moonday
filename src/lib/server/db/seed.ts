import * as schema from './schema';
import { BUILTIN_KEYS } from '../../characters/builtin';
import { ensureBuiltinRow } from '../characters/rows';
import { safeErrorMessage } from '../security/redaction';
import { createDatabase, type MoondayDatabase } from './connect';
import { assertSafeDatabase, DEV_OR_TEST_DB_NAME } from './db-guard';

/**
 * Makes the rows of the built-in characters. Optional: each is also made when somebody first talks to it.
 * Uses the caller's connection and closes nothing.
 */
export async function seed(db: MoondayDatabase) {
	for (const key of BUILTIN_KEYS) await ensureBuiltinRow(db, key);
	console.log('Seeding complete.');
}

async function runSeed() {
	const connectionString = process.env.DATABASE_URL;
	if (!connectionString) {
		throw new Error('DATABASE_URL is not set. `bun run setup` writes a .env with one.');
	}
	// Runs before any connection is created.
	assertSafeDatabase(connectionString, {
		allow: DEV_OR_TEST_DB_NAME,
		env: process.env,
		exemptInCi: false,
		purpose: 'db:seed'
	});
	// autoMigrate lets a fresh PGlite directory be seeded before the dev server ever ran;
	// the factory ignores it for Postgres URLs. MOONDAY_PGLITE_AUTO_MIGRATE=0 opts out, as in client.ts.
	const handle = await createDatabase(connectionString, {
		schema,
		quiet: true,
		autoMigrate: process.env.MOONDAY_PGLITE_AUTO_MIGRATE !== '0'
	});
	try {
		await seed(handle.db);
	} finally {
		await handle.close();
	}
}

// Execute if run directly
if (import.meta.url.endsWith(process.argv[1]) || process.argv[1].endsWith('seed.ts')) {
	runSeed()
		// process.exit stays as a backstop in case anything keeps the event loop alive.
		.then(() => process.exit(0))
		.catch((err) => {
			console.error(`Seeding failed: ${safeErrorMessage(err)}`);
			process.exit(1);
		});
}
