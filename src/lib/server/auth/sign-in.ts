import { normalizeUsername } from '../../types/account';
import { findAccount, refreshPasswordHash, type Account } from '../db/queries/accounts';
import { ApiError } from '../http/errors';
import { hashPassword, isOutdatedHash, pretendToVerify, verifyPassword } from './password';
import { forgetAttempts, recordAttempt, waitBeforeAttempt } from './throttle';

/**
 * Checks a name and a password. A wrong name and a wrong password get the same answer after the same
 * time, and both count as an attempt.
 */
export async function checkCredentials(username: string, password: string): Promise<Account> {
	const name = normalizeUsername(username);
	const wait = waitBeforeAttempt(name);
	if (wait > 0) {
		const seconds = Math.ceil(wait / 1000);
		throw new ApiError(
			429,
			'TOO_MANY_ATTEMPTS',
			`Too many attempts. Please wait ${seconds < 90 ? `${seconds} seconds` : `${Math.ceil(seconds / 60)} minutes`} and try again.`,
			{ 'Retry-After': String(seconds) }
		);
	}
	recordAttempt(name);

	const account = await findAccount(name);
	const isValid = account
		? await verifyPassword(password, account.passwordHash)
		: await pretendToVerify(password);
	if (!account || !isValid) {
		throw new ApiError(401, 'WRONG_CREDENTIALS', 'That name and password do not match.');
	}
	forgetAttempts(name);
	if (isOutdatedHash(account.passwordHash)) {
		await refreshPasswordHash(account.userId, await hashPassword(password));
	}
	return account;
}
