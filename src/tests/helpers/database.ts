import { inArray } from 'drizzle-orm';
import { probeDatabase } from './probe-database';

/**
 * Whether Postgres is reachable, resolved once per test file.
 *
 * Database-backed suites gate on this with `describe.skipIf(!databaseAvailable)`
 * so they skip cleanly instead of emitting a wall of ECONNREFUSED stack traces.
 * That matters for more than tidiness: with a third of the suite already red for
 * want of a database, a genuine failure is easy to miss. One had been hiding
 * there — a routing test that reached a live provider API on every run.
 *
 * The "database unavailable" notice is printed once from the Vitest globalSetup;
 * printing it here would repeat it for every gated file.
 */
export const databaseAvailable = await probeDatabase();

/** Removes users by display name. Names are encrypted, so the database cannot look them up itself. */
export async function deleteUsersNamed(name: string): Promise<void> {
	const { db } = await import('../../lib/server/db/client');
	const { users } = await import('../../lib/server/db/schema');
	const everyone = await db.select({ id: users.id, displayName: users.displayName }).from(users);
	const ids = everyone.filter(({ displayName }) => displayName === name).map(({ id }) => id);
	if (ids.length > 0) await db.delete(users).where(inArray(users.id, ids));
}
