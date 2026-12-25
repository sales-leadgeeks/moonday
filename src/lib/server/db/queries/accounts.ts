import { and, asc, eq, TransactionRollbackError } from 'drizzle-orm';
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
	mustChangePassword?: boolean;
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

/** Sets a new password and signs that person out everywhere. */
export async function setPassword(
	userId: string,
	passwordHash: string,
	{
		mustChange = false,
		insteadOf
	}: {
		mustChange?: boolean;
		/** The hash that was checked. If it is another one by now, the owner has just set a new password, and that one stays. */
		insteadOf?: string;
	} = {}
): Promise<boolean> {
	return db.transaction(async (tx) => {
		const updated = await tx
			.update(accounts)
			.set({ passwordHash, mustChangePassword: mustChange, updatedAt: new Date() })
			.where(
				and(
					eq(accounts.userId, userId),
					insteadOf === undefined ? undefined : eq(accounts.passwordHash, insteadOf)
				)
			)
			.returning({ userId: accounts.userId });
		if (updated.length === 0) return false;
		await tx.delete(sessions).where(eq(sessions.userId, userId));
		return true;
	});
}

/** The same password under a newer cost, unless it was changed in the meantime. */
export async function refreshPasswordHash(
	userId: string,
	verifiedHash: string,
	passwordHash: string
): Promise<boolean> {
	const refreshed = await db
		.update(accounts)
		.set({ passwordHash })
		.where(and(eq(accounts.userId, userId), eq(accounts.passwordHash, verifiedHash)))
		.returning({ userId: accounts.userId });
	return refreshed.length > 0;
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
