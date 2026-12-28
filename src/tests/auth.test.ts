import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import { apiEvent, CookieJar } from './helpers/api-event';
import { insertFullUser } from './helpers/full-user';
import { hashPassword, isOutdatedHash, verifyPassword } from '../lib/server/auth/password';
import { MAX_LIFETIME_MS, resolveSession, startSession } from '../lib/server/auth/sessions';
import {
	forgetAttempts,
	recordAttempt,
	resetThrottle,
	waitBeforeAttempt
} from '../lib/server/auth/throttle';
import { loadConfig } from '../lib/server/config';
import { closeDatabase, db } from '../lib/server/db/client';
import {
	createAccount,
	findAccount,
	refreshPasswordHash,
	setPassword
} from '../lib/server/db/queries/accounts';
import { collectUserExport } from '../lib/server/db/queries/export';
import { getLocalUser, getOrCreateLocalUser } from '../lib/server/db/queries/users';
import { accounts, sessions, users } from '../lib/server/db/schema';
import type { RouteHandler } from '../lib/server/http/route';
import { resetRateLimits } from '../lib/server/rateLimiter';
import type { AccountRole } from '../lib/types/account';
import { PUT as changePassword } from '../routes/api/account/password/+server';
import { GET as listAccounts, POST as addAccount } from '../routes/api/accounts/+server';
import {
	DELETE as removeAccount,
	PATCH as resetPassword
} from '../routes/api/accounts/[id]/+server';
import { DELETE as deleteData } from '../routes/api/data/+server';
import { DELETE as signOut, POST as signIn } from '../routes/api/session/+server';

/** Cheap to compute, so the tests spend their time on the rules rather than on hashing. */
const CHEAP = { N: 2 ** 4, r: 8, p: 1 };
const PASSWORD = 'tidal pools at dusk';

describe('passwords', () => {
	it('opens with the same words only, and stores neither them nor the same value twice', async () => {
		const stored = await hashPassword('café au clair', CHEAP);
		expect(stored).toMatch(/^scrypt\$16\$8\$1\$/);
		expect(stored).not.toContain('café');
		expect(await verifyPassword('café au clair', stored)).toBe(true);
		expect(await verifyPassword('cafe\u0301 au clair', stored)).toBe(true);
		expect(await verifyPassword('cafe au clair', stored)).toBe(false);
		expect(await hashPassword('café au clair', CHEAP)).not.toBe(stored);
	});

	it('treats a damaged value as a password that does not fit', async () => {
		for (const stored of ['', 'plain', 'scrypt$16$8$1$short$short']) {
			expect(await verifyPassword(PASSWORD, stored)).toBe(false);
		}
	});

	it('uses the cost recommended for passwords by default', async () => {
		const stored = await hashPassword(PASSWORD);
		expect(stored).toMatch(/^scrypt\$131072\$8\$1\$/);
		expect(isOutdatedHash(stored)).toBe(false);
		expect(isOutdatedHash(await hashPassword(PASSWORD, CHEAP))).toBe(true);
	});
});

describe('throttle', () => {
	beforeEach(resetThrottle);

	it('allows a few mistakes, then makes each further guess wait longer', () => {
		for (let guess = 0; guess < 5; guess++) {
			expect(waitBeforeAttempt('mira', 0)).toBe(0);
			recordAttempt('mira', 0);
		}
		expect(waitBeforeAttempt('mira', 0)).toBe(5_000);
		expect(waitBeforeAttempt('mira', 5_000)).toBe(0);
		recordAttempt('mira', 5_000);
		expect(waitBeforeAttempt('mira', 5_000)).toBe(10_000);
		for (let guess = 0; guess < 20; guess++) recordAttempt('mira', 5_000);
		expect(waitBeforeAttempt('mira', 5_000)).toBe(15 * 60_000);
		expect(waitBeforeAttempt('someone-else', 5_000)).toBe(0);
	});

	it('forgets after success, after an hour, and when too many names are tried', () => {
		const lock = (name: string, now = 0) => {
			for (let guess = 0; guess < 6; guess++) recordAttempt(name, now);
		};
		lock('mira');
		forgetAttempts('mira');
		expect(waitBeforeAttempt('mira', 0)).toBe(0);
		lock('mira');
		expect(waitBeforeAttempt('mira', 61 * 60_000)).toBe(0);
		lock('first');
		for (let index = 0; index < 1_000; index++) recordAttempt(`name-${index}`, 1);
		expect(waitBeforeAttempt('first', 1)).toBe(0);
	});
});

describe('MOONDAY_REQUIRE_LOGIN', () => {
	const required = (value?: string) => loadConfig({ MOONDAY_REQUIRE_LOGIN: value }).auth.required;

	it('is off unless it is turned on', () => {
		for (const value of [undefined, '', 'false', '0', 'No', 'off'])
			expect(required(value)).toBe(false);
		for (const value of ['true', '1', 'YES', 'on']) expect(required(value)).toBe(true);
	});

	it('refuses a value it does not understand instead of staying open', () => {
		expect(() => required('ture')).toThrow('MOONDAY_REQUIRE_LOGIN');
	});
});

// Checking a password is slow on purpose, and slower still on a busy machine.
describe.skipIf(!databaseAvailable)('accounts', { timeout: 30_000 }, () => {
	beforeEach(async () => {
		vi.stubEnv('MOONDAY_REQUIRE_LOGIN', 'true');
		vi.spyOn(console, 'error').mockImplementation(() => {});
		resetThrottle();
		resetRateLimits();
		await db.delete(users);
	});
	afterEach(() => {
		vi.unstubAllEnvs();
		vi.useRealTimers();
		vi.restoreAllMocks();
	});
	afterAll(async () => {
		await db.delete(users);
		await closeDatabase();
	});

	const makeAccount = async (username: string, role: AccountRole = 'owner') =>
		(await createAccount({ username, role, passwordHash: await hashPassword(PASSWORD, CHEAP) }))!;

	/** Sends a request the way the server does: the hook looks at the cookie first. */
	async function call(
		handler: RouteHandler,
		method: string,
		path: string,
		{
			body,
			browser = new CookieJar(),
			id
		}: { body?: unknown; browser?: CookieJar; id?: string } = {}
	) {
		const event = apiEvent(method, path, body, { cookies: browser, params: id ? { id } : {} });
		event.locals.session = await resolveSession(event);
		const response = await handler(event);
		const text = await response.text();
		return {
			status: response.status,
			headers: response.headers,
			body: text ? JSON.parse(text) : null
		};
	}
	async function signedIn(username: string, password = PASSWORD) {
		const browser = new CookieJar();
		const answer = await call(signIn, 'POST', '/api/session', {
			body: { username, password },
			browser
		});
		expect(answer.status).toBe(200);
		return browser;
	}
	const whoIs = async (browser: CookieJar) =>
		(await resolveSession(apiEvent('GET', '/', undefined, { cookies: browser })))?.username ?? null;

	it('gives the owner everything that was stored before there were accounts', async () => {
		const before = await insertFullUser();
		const owner = await makeAccount('mira');
		expect(owner.userId).toBe(before);
		const session = await signedIn('Mira ');
		const active = await resolveSession(apiEvent('GET', '/', undefined, { cookies: session }));
		expect(active).toMatchObject({ role: 'owner', user: { id: before } });
		expect((await collectUserExport(before)).conversations).toHaveLength(2);
	});

	it('keeps only a hash of the token and an http-only cookie', async () => {
		await makeAccount('mira');
		const browser = await signedIn('mira');
		const [[name, token]] = [...browser.values];
		expect([...browser.values.keys()]).toEqual(['moonday_session', 'moonday_device']);
		expect(name).toBe('moonday_session');
		expect(browser.options.get(name)).toMatchObject({
			httpOnly: true,
			sameSite: 'lax',
			secure: false,
			path: '/'
		});
		expect(token.length).toBeGreaterThanOrEqual(43);
		expect(JSON.stringify(await db.select().from(sessions))).not.toContain(token);
	});

	it('uses a secure, host-bound cookie when MOONDAY is reached over https', async () => {
		vi.stubEnv('ORIGIN', 'https://moon.example');
		await makeAccount('mira');
		const browser = await signedIn('mira');
		const [name] = [...browser.values.keys()];
		expect(name).toBe('__Host-moonday_session');
		expect(browser.options.get(name)).toMatchObject({ secure: true, path: '/', httpOnly: true });
		expect(browser.options.get(name)).not.toHaveProperty('domain');
	});

	it('gives the same answer for a wrong name and a wrong password', async () => {
		await makeAccount('mira');
		const answers = [];
		for (const username of ['mira', 'nobody']) {
			answers.push(
				await call(signIn, 'POST', '/api/session', { body: { username, password: 'wrong words' } })
			);
		}
		expect(answers[0].status).toBe(401);
		expect(answers[0].body).toEqual(answers[1].body);
	});

	it('stops guessing, also many guesses at once, and the right password has to wait too', async () => {
		await makeAccount('mira');
		const guess = (password: string) =>
			call(signIn, 'POST', '/api/session', { body: { username: 'mira', password } });
		const statuses = await Promise.all(
			Array.from({ length: 12 }, () => guess('wrong words').then(({ status }) => status))
		);
		expect(statuses.filter((status) => status === 401)).toHaveLength(5);
		expect(statuses.filter((status) => status === 429)).toHaveLength(7);
		const locked = await guess(PASSWORD);
		expect(locked.status).toBe(429);
		expect(locked.body.error.code).toBe('TOO_MANY_ATTEMPTS');
		expect(Number(locked.headers.get('Retry-After'))).toBeGreaterThan(0);
	});

	it('does not let a stranger lock out a browser that has been here before', async () => {
		const owner = await makeAccount('mira');
		const own = await signedIn('mira');
		await call(signOut, 'DELETE', '/api/session', { browser: own });
		const guess = (password: string, browser?: CookieJar) =>
			call(signIn, 'POST', '/api/session', { body: { username: 'mira', password }, browser });
		for (let index = 0; index < 8; index++) await guess('wrong words');
		expect((await guess(PASSWORD)).status).toBe(429);
		expect((await guess(PASSWORD, own)).status).toBe(200);
		// Nobody can make such a cookie up, or use one that was made for another name.
		const forged = new CookieJar();
		forged.set(
			'moonday_device',
			own.get('moonday_device')!.replace(/^./, (first) => (first === 'x' ? 'y' : 'x')),
			{}
		);
		expect((await guess(PASSWORD, forged)).status).toBe(429);
		await makeAccount('budi', 'member');
		const other = await signedIn('budi');
		await call(signOut, 'DELETE', '/api/session', { browser: other });
		expect((await guess(PASSWORD, other)).status).toBe(429);
		// A reset ends the wait for everybody.
		await setPassword(owner.userId, await hashPassword('reset by hand', CHEAP));
		expect((await guess('reset by hand')).status).toBe(200);
	});

	it('gives a member no extra guesses at the password of somebody else', async () => {
		await makeAccount('mira');
		await makeAccount('budi', 'member');
		const statuses: number[] = [];
		for (let round = 0; round < 3; round++) {
			const member = await signedIn('budi');
			for (let index = 0; index < 4; index++) {
				const { status } = await call(signIn, 'POST', '/api/session', {
					body: { username: 'mira', password: 'wrong words' },
					browser: member
				});
				statuses.push(status);
			}
		}
		expect(statuses.filter((status) => status === 401)).toHaveLength(5);
	});

	it('does not sign anybody in with a password that is being replaced', async () => {
		const { userId, passwordHash } = await makeAccount('mira');
		const event = apiEvent('POST', '/api/session', undefined);
		await setPassword(userId, await hashPassword('something new', CHEAP));
		await expect(startSession(event, userId, passwordHash)).rejects.toMatchObject({ status: 401 });
		expect(await db.select().from(sessions)).toEqual([]);
		// Nor does a late improvement of the hash bring the old password back.
		expect(await refreshPasswordHash(userId, passwordHash, 'old one again')).toBe(false);
	});

	it('lets somebody whose password was chosen for them do nothing but choose another', async () => {
		await makeAccount('mira');
		const owner = await signedIn('mira');
		await call(addAccount, 'POST', '/api/accounts', {
			browser: owner,
			body: { username: 'budi', password: PASSWORD }
		});
		const browser = new CookieJar();
		const first = await call(signIn, 'POST', '/api/session', {
			body: { username: 'budi', password: PASSWORD },
			browser
		});
		expect(first.body.mustChangePassword).toBe(true);
		const active = () => resolveSession(apiEvent('GET', '/', undefined, { cookies: browser }));
		expect((await active())?.mustChangePassword).toBe(true);
		// Keeping it would leave the owner with a key to it.
		const kept = await call(changePassword, 'PUT', '/api/account/password', {
			browser,
			body: { current: PASSWORD, next: PASSWORD }
		});
		expect(kept.body.error.code).toBe('PASSWORD_UNCHANGED');
		expect((await active())?.mustChangePassword).toBe(true);
		await call(changePassword, 'PUT', '/api/account/password', {
			browser,
			body: { current: PASSWORD, next: 'nobody else knows' }
		});
		expect((await active())?.mustChangePassword).toBe(false);
	});

	it('starts a new session at every sign-in and ends the one from before', async () => {
		await makeAccount('mira');
		const browser = await signedIn('mira');
		const [old] = [...browser.values.values()];
		await call(signIn, 'POST', '/api/session', {
			body: { username: 'mira', password: PASSWORD },
			browser
		});
		const [fresh] = [...browser.values.values()];
		expect(fresh).not.toBe(old);
		const stale = new CookieJar();
		stale.set('moonday_session', old, {});
		expect(await whoIs(stale)).toBeNull();
		expect(await whoIs(browser)).toBe('mira');
		expect(await db.select().from(sessions)).toHaveLength(1);
	});

	it('improves a password hash from a cheaper time without anyone noticing', async () => {
		await makeAccount('mira');
		await signedIn('mira');
		expect(isOutdatedHash((await findAccount('mira'))!.passwordHash)).toBe(false);
		expect(await whoIs(await signedIn('mira'))).toBe('mira');
	});

	it('signs out here, or everywhere', async () => {
		await makeAccount('mira');
		await makeAccount('budi', 'member');
		const [phone, laptop, other] = [
			await signedIn('mira'),
			await signedIn('mira'),
			await signedIn('budi')
		];
		expect((await call(signOut, 'DELETE', '/api/session', { browser: phone })).status).toBe(204);
		expect([await whoIs(phone), await whoIs(laptop)]).toEqual([null, 'mira']);
		expect(phone.values.has('moonday_session')).toBe(false);

		const again = await signedIn('mira');
		await call(signOut, 'DELETE', '/api/session', { browser: again, body: { everywhere: true } });
		expect([await whoIs(again), await whoIs(laptop), await whoIs(other)]).toEqual([
			null,
			null,
			'budi'
		]);
		// Nobody is signed in any more, and asking again does no harm.
		expect((await call(signOut, 'DELETE', '/api/session', { browser: phone })).status).toBe(204);
	});

	it('ends a session that is not used, extends one that is, and ends that too some day', async () => {
		await makeAccount('mira');
		const start = Date.now();
		vi.useFakeTimers({ now: start, toFake: ['Date'] });
		const day = 24 * 60 * 60 * 1000;
		const browser = await signedIn('mira');
		const idle = await signedIn('mira');
		vi.setSystemTime(start + 20 * day);
		expect(await whoIs(browser)).toBe('mira');
		vi.setSystemTime(start + 40 * day);
		expect(await whoIs(browser)).toBe('mira');
		expect(await whoIs(idle)).toBeNull();
		for (let days = 60; days * day < MAX_LIFETIME_MS; days += 20) {
			vi.setSystemTime(start + days * day);
			expect(await whoIs(browser)).toBe('mira');
		}
		vi.setSystemTime(start + MAX_LIFETIME_MS + day);
		expect(await whoIs(browser)).toBeNull();
	});

	it('changes a password only with the current one, and signs out every other browser', async () => {
		await makeAccount('mira');
		const [here, there] = [await signedIn('mira'), await signedIn('mira')];
		const change = (current: string, next: string) =>
			call(changePassword, 'PUT', '/api/account/password', {
				browser: here,
				body: { current, next }
			});
		const refused = await change('wrong words', 'a much better one');
		expect(refused.status).toBe(401);
		// Nobody was asked for a name here.
		expect(refused.body.error.message).toBe('The current password is not right.');
		expect((await change(PASSWORD, 'short')).status).toBe(400);
		expect(await whoIs(there)).toBe('mira');

		expect((await change(PASSWORD, 'a much better one')).status).toBe(204);
		expect([await whoIs(here), await whoIs(there)]).toEqual(['mira', null]);
		expect(await whoIs(await signedIn('mira', 'a much better one'))).toBe('mira');
	});

	it('gives a member a new password, and nobody else', async () => {
		await makeAccount('mira');
		const member = await makeAccount('budi', 'member');
		await makeAccount('sari', 'member');
		const [owner, budi, sari] = [
			await signedIn('mira'),
			await signedIn('budi'),
			await signedIn('sari')
		];
		const given = await call(resetPassword, 'PATCH', `/api/accounts/${member.userId}`, {
			browser: owner,
			id: member.userId,
			body: { password: 'only for budi' }
		});
		expect(given.status).toBe(204);
		expect([await whoIs(owner), await whoIs(budi), await whoIs(sari)]).toEqual([
			'mira',
			null,
			'sari'
		]);
		const enter = async (username: string, password: string) =>
			(
				await call(signIn, 'POST', '/api/session', {
					body: { username, password },
					browser: new CookieJar()
				})
			).body;
		// The owner knows it, so it opens nothing but the page for choosing another.
		expect(await enter('budi', 'only for budi')).toMatchObject({ mustChangePassword: true });
		expect(await enter('mira', PASSWORD)).toMatchObject({ mustChangePassword: false });
		expect(await enter('sari', PASSWORD)).toMatchObject({ mustChangePassword: false });
	});

	it('lets only the owner look after accounts', async () => {
		const owner = await makeAccount('mira');
		const member = await makeAccount('budi', 'member');
		const [ownerBrowser, memberBrowser] = [await signedIn('mira'), await signedIn('budi')];
		const attempts = (browser: CookieJar) =>
			Promise.all([
				call(listAccounts, 'GET', '/api/accounts', { browser }),
				call(addAccount, 'POST', '/api/accounts', {
					browser,
					body: { username: 'eve', password: PASSWORD }
				}),
				call(resetPassword, 'PATCH', `/api/accounts/${owner.userId}`, {
					browser,
					id: owner.userId,
					body: { password: PASSWORD }
				}),
				call(removeAccount, 'DELETE', `/api/accounts/${member.userId}`, {
					browser,
					id: member.userId
				})
			]);
		for (const { status, body } of await attempts(memberBrowser)) {
			expect([status, body.error.code]).toEqual([403, 'OWNER_ONLY']);
		}
		expect(await whoIs(memberBrowser)).toBe('budi');

		const [list, added, ownReset, removed] = await attempts(ownerBrowser);
		expect(list.status).toBe(200);
		expect(JSON.stringify(list.body)).not.toMatch(/scrypt|hash/i);
		expect(added.status).toBe(201);
		// The owner's own password needs the current one, and the owner cannot be removed.
		expect(ownReset.status).toBe(404);
		expect(removed.status).toBe(204);
		expect(
			(await call(removeAccount, 'DELETE', '/', { browser: ownerBrowser, id: owner.userId })).status
		).toBe(404);
		expect(await whoIs(memberBrowser)).toBeNull();
		expect((await db.select().from(accounts)).map(({ username }) => username).sort()).toEqual([
			'eve',
			'mira'
		]);
	});

	it('refuses a name that is taken or not a name, however it is written', async () => {
		await makeAccount('mira');
		const browser = await signedIn('mira');
		const add = (username: string) =>
			call(addAccount, 'POST', '/api/accounts', {
				browser,
				body: { username, password: PASSWORD }
			});
		expect((await add('  MIRA ')).status).toBe(409);
		for (const name of ['', 'a', '-budi', 'b udi', 'budi/../x', 'x'.repeat(33)]) {
			expect((await add(name)).status, name).toBe(400);
		}
		// Whoever was made for the name that turned out to be taken is gone again.
		expect(await db.select().from(users)).toHaveLength(1);
		const both = await Promise.all([add('budi'), add('Budi')]);
		expect(both.map(({ status }) => status).sort()).toEqual([201, 409]);
		expect(await db.select().from(users)).toHaveLength(2);
	});

	it('starts the owner over without locking them out, and lets a member go', async () => {
		const old = await insertFullUser();
		await makeAccount('mira');
		await makeAccount('budi', 'member');
		const [owner, member] = [await signedIn('mira'), await signedIn('budi')];
		const everything = { body: { everything: true } };

		expect(
			(await call(deleteData, 'DELETE', '/api/data', { ...everything, browser: owner })).status
		).toBe(204);
		expect(await whoIs(owner)).toBe('mira');
		expect(await db.select().from(users).where(eq(users.id, old))).toEqual([]);
		expect(await whoIs(await signedIn('mira'))).toBe('mira');
		// The owner is now the newest user and still the one this installation belongs to.
		expect((await getLocalUser())?.id).toBe((await findAccount('mira'))!.userId);

		await call(deleteData, 'DELETE', '/api/data', { ...everything, browser: member });
		expect(await whoIs(member)).toBeNull();
		expect(await findAccount('budi')).toBeNull();
	});

	it('never takes a member for the local user when signing in is turned off again', async () => {
		await makeAccount('budi', 'member');
		const local = await getOrCreateLocalUser();
		expect(local.id).not.toBe((await findAccount('budi'))!.userId);
	});

	it('has nothing to sign in to when nobody has to', async () => {
		vi.stubEnv('MOONDAY_REQUIRE_LOGIN', 'false');
		await makeAccount('mira');
		const answer = await call(signIn, 'POST', '/api/session', {
			body: { username: 'mira', password: PASSWORD }
		});
		expect([answer.status, answer.body.error.code]).toEqual([409, 'SIGN_IN_NOT_NEEDED']);
		expect((await call(listAccounts, 'GET', '/api/accounts')).status).toBe(403);
	});
});
