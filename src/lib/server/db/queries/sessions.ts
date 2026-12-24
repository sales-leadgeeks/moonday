import { eq, lt } from 'drizzle-orm';
import type { AccountRole } from '../../../types/account';
import { db } from '../client';
import { accounts, sessions, users } from '../schema';
import type { User } from './users';

export type StoredSession = typeof sessions.$inferSelect;
export type ActiveSession = {
	session: StoredSession;
	user: User;
	username: string;
	role: AccountRole;
};

/** Finds a session with the person it belongs to. Without an account there is nobody to sign in as. */
export async function findSession(tokenHash: string): Promise<ActiveSession | null> {
	const [row] = await db
		.select({
			session: sessions,
			user: users,
			username: accounts.username,
			role: accounts.role
		})
		.from(sessions)
		.innerJoin(users, eq(sessions.userId, users.id))
		.innerJoin(accounts, eq(accounts.userId, users.id))
		.where(eq(sessions.tokenHash, tokenHash))
		.limit(1);
	return row ?? null;
}

/** Stores a new session and tidies up sessions that have run out. */
export async function insertSession(input: {
	userId: string;
	tokenHash: string;
	expiresAt: Date;
}): Promise<StoredSession> {
	await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
	const [session] = await db.insert(sessions).values(input).returning();
	return session;
}

export async function extendSession(id: string, expiresAt: Date): Promise<void> {
	await db.update(sessions).set({ expiresAt, lastUsedAt: new Date() }).where(eq(sessions.id, id));
}

export async function deleteSessionByToken(tokenHash: string): Promise<void> {
	await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
}

export async function deleteSessionsOf(userId: string): Promise<void> {
	await db.delete(sessions).where(eq(sessions.userId, userId));
}
