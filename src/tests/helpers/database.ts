import { inArray } from 'drizzle-orm';
import { probeDatabase } from './probe-database';

/**
 * Whether Postgres is reachable, resolved once per test file.
 *
 * Without one, `global-setup.ts` has already ended the run. This is for a database that goes away in the middle: its
 * suites are skipped instead of printing a wall of ECONNREFUSED.
 */
export const databaseAvailable = (await probeDatabase()) === true;

/** Removes users by display name. Names are encrypted, so the database cannot look them up itself. */
export async function deleteUsersNamed(name: string): Promise<void> {
	const { db } = await import('../../lib/server/db/client');
	const { users } = await import('../../lib/server/db/schema');
	const everyone = await db.select({ id: users.id, displayName: users.displayName }).from(users);
	const ids = everyone.filter(({ displayName }) => displayName === name).map(({ id }) => id);
	if (ids.length > 0) await db.delete(users).where(inArray(users.id, ids));
}
