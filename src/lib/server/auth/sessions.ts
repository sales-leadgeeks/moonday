import { say } from '$lib/server/messages';
import { createHash, randomBytes } from 'node:crypto';
import type { RequestEvent } from '@sveltejs/kit';
import {
	deleteSessionByToken,
	extendSession,
	findSession,
	insertSession,
	type ActiveSession
} from '../db/queries/sessions';
import { withinReach } from '../db/client';
import { ApiError } from '../http/errors';
import { isHttps } from './cookies';

/**
 * Signed-in browsers. The cookie holds a random token and the database only its hash, so neither a
 * backup nor a leaked table signs anyone in.
 */
const DAY = 24 * 60 * 60 * 1000;
/** Unused for this long, a session ends. */
export const IDLE_LIFETIME_MS = 30 * DAY;
/** However much it is used, a session ends after this long. */
export const MAX_LIFETIME_MS = 180 * DAY;
/** How often use is written down; not on every request. */
const RENEW_AFTER_MS = 60 * 60 * 1000;

const hashToken = (token: string) => createHash('sha256').update(token).digest('base64url');

/** The `__Host-` prefix makes browsers insist on https, this exact host and the whole site. */
const cookieName = () => (isHttps() ? '__Host-moonday_session' : 'moonday_session');
const cookieOptions = () =>
	({ path: '/', httpOnly: true, sameSite: 'lax', secure: isHttps() }) as const;

function setCookie(event: RequestEvent, token: string, expires: Date) {
	event.cookies.set(cookieName(), token, { ...cookieOptions(), expires });
}

/**
 * Signs this browser in under a fresh token. A session it already had ends. `verifiedHash` is the password
 * hash that was just checked: if it has been replaced in the meantime, nobody is signed in.
 */
export async function startSession(
	event: RequestEvent,
	userId: string,
	verifiedHash?: string
): Promise<void> {
	const previous = event.cookies.get(cookieName());
	const token = randomBytes(32).toString('base64url');
	const expiresAt = new Date(Date.now() + IDLE_LIFETIME_MS);
	const session = await insertSession(
		{ userId, tokenHash: hashToken(token), expiresAt },
		verifiedHash
	);
	if (!session) {
		throw new ApiError(401, 'WRONG_CREDENTIALS', say.refusals.wrongCredentials);
	}
	if (previous) await deleteSessionByToken(hashToken(previous));
	setCookie(event, token, expiresAt);
}

/** Who this browser is signed in as, or `null`. Keeps a session in use from running out. */
export async function resolveSession(event: RequestEvent): Promise<ActiveSession | null> {
	const token = event.cookies.get(cookieName());
	if (!token) return null;
	const active = await withinReach(findSession(hashToken(token)));
	const now = Date.now();
	if (!active || active.session.expiresAt.getTime() <= now) return null;

	const { id, createdAt, lastUsedAt } = active.session;
	if (now - lastUsedAt.getTime() > RENEW_AFTER_MS) {
		const expiresAt = new Date(
			Math.min(now + IDLE_LIFETIME_MS, createdAt.getTime() + MAX_LIFETIME_MS)
		);
		await extendSession(id, expiresAt);
		setCookie(event, token, expiresAt);
	}
	return active;
}

/** Forgets the token here and in the database. */
export async function endSession(event: RequestEvent): Promise<void> {
	const token = event.cookies.get(cookieName());
	if (token) await deleteSessionByToken(hashToken(token));
	event.cookies.delete(cookieName(), cookieOptions());
}
