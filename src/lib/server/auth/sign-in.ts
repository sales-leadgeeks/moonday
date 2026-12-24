import type { RequestEvent } from '@sveltejs/kit';
import { normalizeUsername } from '../../types/account';
import { findAccount, refreshPasswordHash, type Account } from '../db/queries/accounts';
import { ApiError } from '../http/errors';
import { knownDevice } from './device';
import { hashPassword, isOutdatedHash, pretendToVerify, verifyPassword } from './password';
import { forgetAttempts, recordAttempt, waitBeforeAttempt } from './throttle';

/**
 * Whose attempts are counted together. Everybody shares one count for a name, except a browser that has
 * signed in under it before and somebody who is signed in already: a stranger's bad guesses must not keep
 * them out. A new password starts a new count, so a reset also ends the wait.
 */
function countFor(event: RequestEvent, name: string, account: Account | null): string {
	const own = event.locals.session?.session.id ?? knownDevice(event, name) ?? 'anyone';
	return `${name}:${own}:${account?.passwordHash.slice(-12) ?? ''}`;
}

/**
 * Checks a name and a password. A wrong name and a wrong password get the same answer after the same
 * time, and both count as an attempt.
 */
export async function checkCredentials(
	event: RequestEvent,
	username: string,
	password: string
): Promise<Account> {
	const name = normalizeUsername(username);
	const account = await findAccount(name);
	const count = countFor(event, name, account);
	const wait = waitBeforeAttempt(count);
	if (wait > 0) {
		const seconds = Math.ceil(wait / 1000);
		throw new ApiError(
			429,
			'TOO_MANY_ATTEMPTS',
			`Too many attempts. Please wait ${seconds < 90 ? `${seconds} seconds` : `${Math.ceil(seconds / 60)} minutes`} and try again.`,
			{ 'Retry-After': String(seconds) }
		);
	}
	recordAttempt(count);

	const isValid = account
		? await verifyPassword(password, account.passwordHash)
		: await pretendToVerify(password);
	if (!account || !isValid) {
		throw new ApiError(401, 'WRONG_CREDENTIALS', 'That name and password do not match.');
	}
	forgetAttempts(count);
	if (!isOutdatedHash(account.passwordHash)) return account;
	const passwordHash = await hashPassword(password);
	const refreshed = await refreshPasswordHash(account.userId, account.passwordHash, passwordHash);
	return refreshed ? { ...account, passwordHash } : account;
}
