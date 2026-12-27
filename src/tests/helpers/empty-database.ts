import { env } from '$env/dynamic/private';
import postgres from 'postgres';
import { isPgliteUrl, isTestDatabase } from '../../lib/server/db/db-guard';

/**
 * What `db:seed` or `db:reset` has left in a test database is encrypted with the key in `.env`, and the tests have one of their own.
 * Only ever a database with `test` in its name.
 */
export async function emptyTheTestDatabase(): Promise<void> {
	const url = env.DATABASE_URL || process.env.DATABASE_URL;
	if (!url || isPgliteUrl(url) || !isTestDatabase(url)) return;
	const sql = postgres(url, { max: 1, connect_timeout: 3, onnotice: () => {} });
	try {
		await sql`truncate table users, character_profiles, ai_provider_logs cascade`;
	} finally {
		await sql.end({ timeout: 5 });
	}
}
