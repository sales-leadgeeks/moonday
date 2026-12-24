import { getLocalUser, getOrCreateLocalUser, type User } from '../db/queries/users';

export type CurrentUser = User;

/** The user a request acts for, created on first use. Every route and page load resolves it here. */
export async function currentUser(): Promise<CurrentUser> {
	return getOrCreateLocalUser();
}

/** The same user, but `null` before first use: for reads that must not write anything. */
export async function existingUser(): Promise<CurrentUser | null> {
	return getLocalUser();
}
