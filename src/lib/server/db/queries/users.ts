import { asc, eq, getTableColumns, isNull, or, sql } from 'drizzle-orm';
import { db } from '../client';
import { accounts, users } from '../schema';
import { DEFAULT_DISPLAY_NAME } from '../../../settings/profile';

export type User = typeof users.$inferSelect;

export { DEFAULT_DISPLAY_NAME };

export async function createUser(input: { displayName: string }): Promise<User> {
	const [user] = await db.insert(users).values(input).returning();
	return user;
}

export async function getUser(id: string): Promise<User | null> {
	const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
	return user ?? null;
}

/**
 * The installation's own user: the owner once there are accounts, otherwise the oldest user. A member is
 * never taken for them, even if the owner has started over and is now the newest.
 * Returns `null` before first use.
 */
export async function getLocalUser(): Promise<User | null> {
	const [user] = await db
		.select(getTableColumns(users))
		.from(users)
		.leftJoin(accounts, eq(accounts.userId, users.id))
		.where(or(isNull(accounts.role), eq(accounts.role, 'owner')))
		.orderBy(sql`${accounts.role} is null`, asc(users.createdAt), asc(users.id))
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
