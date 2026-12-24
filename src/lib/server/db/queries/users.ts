import { asc, eq } from 'drizzle-orm';
import { db } from '../client';
import { users } from '../schema';

export type User = typeof users.$inferSelect;

/** Until the person says who they are. */
export const DEFAULT_DISPLAY_NAME = 'Local User';

export async function createUser(input: { displayName: string }): Promise<User> {
	const [user] = await db.insert(users).values(input).returning();
	return user;
}

export async function getUserById(id: string): Promise<User | null> {
	const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
	return user ?? null;
}

/**
 * The installation's own user: the oldest row, so the answer never depends on physical row order.
 * Returns `null` before first use.
 */
export async function getLocalUser(): Promise<User | null> {
	const [user] = await db
		.select()
		.from(users)
		.orderBy(asc(users.createdAt), asc(users.id))
		.limit(1);
	return user ?? null;
}

let creation: Promise<User> | null = null;

/**
 * Resolves the local user, creating it on first use. The first page load sends several requests at
 * once; they share one insert, otherwise each would create its own user and split the data.
 */
export async function getOrCreateLocalUser(): Promise<User> {
	const existing = await getLocalUser();
	if (existing) return existing;
	creation ??= (async () =>
		(await getLocalUser()) ?? createUser({ displayName: DEFAULT_DISPLAY_NAME }))();
	try {
		return await creation;
	} finally {
		creation = null;
	}
}
