import { t } from '../lib/i18n';
import { createInterface } from 'node:readline';
import {
	MAX_PASSWORD_LENGTH,
	MIN_PASSWORD_LENGTH,
	normalizeUsername,
	USERNAME_PATTERN
} from '$lib/types/account';
import { CliError, CliUsageError } from './errors';
import { registerCleanup } from './lifecycle';

/**
 * `moonday account`: who can sign in. Whoever can run this can already open the database, so it asks
 * for no password; it is the way back in when the owner has lost theirs.
 */
export const ACCOUNT_ACTIONS = ['list', 'add', 'password', 'remove'] as const;
export type AccountAction = (typeof ACCOUNT_ACTIONS)[number];

const DEFAULT_OWNER_NAME = 'owner';

/** Reads one line. On a terminal the characters are not shown; a pipe is read as it is. */
async function readLine(prompt: string, { secret = false } = {}): Promise<string> {
	const { stdin, stderr } = process;
	if (!stdin.isTTY) {
		let piped = '';
		for await (const chunk of stdin) piped += String(chunk);
		return piped.split(/\r?\n/, 1)[0];
	}
	stderr.write(prompt);
	if (!secret) {
		const lines = createInterface({ input: stdin, output: stderr });
		return new Promise((resolve) => lines.question('', (line) => (lines.close(), resolve(line))));
	}
	return new Promise((resolve, reject) => {
		let typed = '';
		const finish = (settle: () => void) => {
			stdin.off('data', onData);
			stdin.setRawMode(false);
			stdin.pause();
			stderr.write('\n');
			settle();
		};
		const onData = (data: Buffer) => {
			for (const character of data.toString('utf8')) {
				if (character === '\r' || character === '\n') return finish(() => resolve(typed));
				if (character === '\u0003') return finish(() => reject(new CliError('Cancelled.', 130)));
				if (character === '\u007f' || character === '\b') typed = [...typed].slice(0, -1).join('');
				else if (character >= ' ') typed += character;
			}
		};
		stdin.setRawMode(true);
		stdin.resume();
		stdin.on('data', onData);
	});
}

async function choosePassword(name: string): Promise<string> {
	const password = await readLine(`New password for ${name}: `, { secret: true });
	if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
		throw new CliError(`A password needs at least ${MIN_PASSWORD_LENGTH} characters.`);
	}
	if (process.stdin.isTTY && (await readLine('Again: ', { secret: true })) !== password) {
		throw new CliError('The two passwords are not the same. Nothing was changed.');
	}
	return password;
}

function checkName(value: string | undefined): string {
	const name = normalizeUsername(value ?? '');
	if (!USERNAME_PATTERN.test(name))
		throw new CliUsageError(`A name has ${t.settings.usernameHint}`);
	return name;
}

export async function runAccountCommand(
	action: AccountAction,
	givenName: string | undefined
): Promise<number> {
	const { getConfig } = await import('$lib/server/config');
	const { ensureKeyMatchesData } = await import('$lib/server/db/key-check');
	const queries = await import('$lib/server/db/queries/accounts');
	const { hashPassword } = await import('$lib/server/auth/password');
	const { closeDatabase } = await import('$lib/server/db/client');
	// An open database would keep the process alive.
	registerCleanup(() => closeDatabase());
	await ensureKeyMatchesData();

	const note = () => {
		if (getConfig().auth.required) return;
		console.log('Nobody is asked to sign in yet. Set MOONDAY_REQUIRE_LOGIN="true" and restart.');
	};

	switch (action) {
		case 'list': {
			const accounts = await queries.listAccounts();
			for (const { username, role } of accounts) console.log(`${username.padEnd(34)}${role}`);
			if (accounts.length === 0) {
				console.log('No accounts yet. `moonday account password` makes one for the owner.');
			}
			note();
			return 0;
		}
		case 'password': {
			const owner = await queries.getOwnerAccount();
			const name = givenName ? checkName(givenName) : (owner?.username ?? DEFAULT_OWNER_NAME);
			const account = await queries.findAccount(name);
			if (!account && owner) throw new CliError(`There is no account called ${name}.`);

			const passwordHash = await hashPassword(await choosePassword(name));
			if (account) {
				await queries.setPassword(account.userId, passwordHash);
				console.log(`Password changed. ${name} is signed out everywhere.`);
			} else {
				await queries.createAccount({ username: name, passwordHash, role: 'owner' });
				console.log(`${name} is the owner now. Everything stored so far belongs to them.`);
			}
			note();
			return 0;
		}
		case 'add': {
			const name = checkName(givenName);
			if (!(await queries.getOwnerAccount())) {
				throw new CliError('Give the owner a password first: moonday account password');
			}
			if (await queries.findAccount(name)) throw new CliError(`${name} is already in use.`);
			const passwordHash = await hashPassword(await choosePassword(name));
			const account = await queries.createAccount({ username: name, passwordHash, role: 'member' });
			if (!account) throw new CliError(`${name} is already in use.`);
			console.log(`${name} can sign in now.`);
			note();
			return 0;
		}
		case 'remove': {
			const name = checkName(givenName);
			const account = await queries.findAccount(name);
			if (!account) throw new CliError(`There is no account called ${name}.`);
			if (account.role === 'owner') throw new CliError('The owner cannot be removed.');
			const typed = await readLine(
				`This deletes ${name} and everything they have stored. Type the name to confirm: `
			);
			if (normalizeUsername(typed) !== name) throw new CliError('Nothing was removed.');
			await queries.removeMember(account.userId);
			console.log(`${name} was removed.`);
			return 0;
		}
	}
}
