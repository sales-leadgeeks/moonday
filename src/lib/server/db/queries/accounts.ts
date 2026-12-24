import { and, asc, eq, ne, TransactionRollbackError } from 'drizzle-orm';
import type { AccountRole, AccountSummary } from '../../../types/account';
import { db } from '../client';
import { accounts, sessions, users } from '../schema';
import { getLocalUser } from './users';

export type Account = typeof accounts.$inferSelect;

export async function findAccount(username: string): Promise<Account | null> {
	const [account] = await db
		.select()
		.from(accounts)
		.where(eq(accounts.username, username))
		.limit(1);
	return account ?? null;
}

export async function getAccount(userId: string): Promise<Account | null> {
	const [account] = await db.select().from(accounts).where(eq(accounts.userId, userId)).limit(1);
	return account ?? null;
}

export async function getOwnerAccount(): Promise<Account | null> {
	const [account] = await db.select().from(accounts).where(eq(accounts.role, 'owner')).limit(1);
	return account ?? null;
}

/** Everyone who can sign in, without anything secret. */
export async function listAccounts(): Promise<AccountSummary[]> {
	const rows = await db
		.select({
			userId: accounts.userId,
			username: accounts.username,
			role: accounts.role,
			createdAt: accounts.createdAt
		})
		.from(accounts)
		.orderBy(asc(accounts.createdAt), asc(accounts.username));
	return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

/**
 * Creates an account. The owner's is attached to the user this installation already has, so everything
 * from before accounts existed is theirs. Returns `null` when the name is taken.
 */
export async function createAccount(input: {
	username: string;
	passwordHash: string;
	role: AccountRole;
}): Promise<Account | null> {
	const existing = input.role === 'owner' ? await getLocalUser() : null;
	try {
		return await db.transaction(async (tx) => {
			const userId =
				existing?.id ??
				(await tx.insert(users).values({ displayName: input.username }).returning())[0].id;
			const [account] = await tx
				.insert(accounts)
				.values({ userId, ...input })
				.onConflictDoNothing({ target: accounts.username })
				.returning();
			// Also undoes the user that was just made for it.
			if (!account) tx.rollback();
			return account;
		});
	} catch (error) {
		if (error instanceof TransactionRollbackError) return null;
		throw error;
	}
}

/** Sets a new password and signs that person out everywhere, except in the session that asked. */
export async function setPassword(
	userId: string,
	passwordHash: string,
	{ keepSession }: { keepSession?: string } = {}
): Promise<boolean> {
	return db.transaction(async (tx) => {
		const updated = await tx
			.update(accounts)
			.set({ passwordHash, updatedAt: new Date() })
			.where(eq(accounts.userId, userId))
			.returning({ userId: accounts.userId });
		await tx
			.delete(sessions)
			.where(
				and(
					eq(sessions.userId, userId),
					keepSession === undefined ? undefined : ne(sessions.id, keepSession)
				)
			);
		return updated.length > 0;
	});
}

/** The same password under a newer cost; nobody has to sign in again. */
export async function refreshPasswordHash(userId: string, passwordHash: string): Promise<void> {
	await db.update(accounts).set({ passwordHash }).where(eq(accounts.userId, userId));
}

/** Removes a member with everything that belongs to them. The owner cannot be removed this way. */
export async function removeMember(userId: string): Promise<boolean> {
	return db.transaction(async (tx) => {
		const [member] = await tx
			.select({ userId: accounts.userId })
			.from(accounts)
			.where(and(eq(accounts.userId, userId), eq(accounts.role, 'member')))
			.limit(1);
		if (!member) return false;
		await tx.delete(users).where(eq(users.id, userId));
		return true;
	});
}
