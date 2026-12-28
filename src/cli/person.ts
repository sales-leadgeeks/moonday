import type { CurrentUser } from '$lib/server/auth/current-user';
import { normalizeUsername } from '$lib/types/account';
import { CliError } from './errors';
import { readLine } from './prompt';

/**
 * Whom this terminal acts for: the owner, or with `--as <name>` somebody else, after their password. Whoever
 * can run this can open the database anyway; the password is there so that nobody ends up in another person's
 * conversations by a slip.
 */
let chosen: CurrentUser | null = null;

/** Set only when `--as` was given. */
export const chosenPerson = () => chosen;

export async function whoIsHere(): Promise<CurrentUser> {
	const { localOwner } = await import('$lib/server/auth/current-user');
	return chosen ?? localOwner();
}

export async function actAs(name: string): Promise<void> {
	if (!process.stdin.isTTY) {
		throw new CliError(
			'Option --as asks for a password, which needs a terminal without piped input.'
		);
	}
	const { ensureKeyMatchesData } = await import('$lib/server/db/key-check');
	const { closeDatabase } = await import('$lib/server/db/client');
	const { registerCleanup } = await import('./lifecycle');
	registerCleanup(() => closeDatabase());
	await ensureKeyMatchesData();
	const password = await readLine(`Password for ${normalizeUsername(name)}: `, { secret: true });
	chosen = await checkPassword(name, password);
}

export async function checkPassword(name: string, password: string): Promise<CurrentUser> {
	const { findAccount } = await import('$lib/server/db/queries/accounts');
	const { pretendToVerify, verifyPassword } = await import('$lib/server/auth/password');
	const { getUser } = await import('$lib/server/db/queries/users');
	const { withinReach } = await import('$lib/server/db/client');
	const account = await withinReach(findAccount(normalizeUsername(name)));
	const isRight = account
		? await verifyPassword(password, account.passwordHash)
		: await pretendToVerify(password);
	const user = account && isRight ? await getUser(account.userId) : null;
	if (!user) throw new CliError('That name and password do not go together.');
	if (account?.mustChangePassword) {
		throw new CliError('Sign in on the web first and choose a password of your own.');
	}
	return user;
}
