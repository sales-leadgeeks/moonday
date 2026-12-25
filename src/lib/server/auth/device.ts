import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { RequestEvent } from '@sveltejs/kit';
import { getRuntimeVariable } from '../config/runtime';
import { isHttps } from './cookies';

/**
 * Remembers that somebody has signed in from this browser before. It opens nothing; it only gives the
 * browser a count of its own when passwords are tried. Without it, whoever can reach the sign-in page
 * could keep everybody else out by guessing badly on purpose.
 *
 * `<random>.<signature>.<signature for the name>`: it says nothing readable and cannot be made up.
 */
const MAX_AGE_SECONDS = 365 * 24 * 60 * 60;
const cookieName = () => (isHttps() ? '__Host-moonday_device' : 'moonday_device');

function sign(...parts: string[]): string {
	const key = getRuntimeVariable('ENCRYPTION_KEY') ?? '';
	return createHmac('sha256', `moonday-device:${key}`).update(parts.join(':')).digest('base64url');
}

function matches(given: string | undefined, expected: string): boolean {
	const [a, b] = [Buffer.from(given ?? ''), Buffer.from(expected)];
	return a.byteLength === b.byteLength && timingSafeEqual(a, b);
}

export function rememberDevice(event: RequestEvent, username: string): void {
	const random = randomBytes(16).toString('base64url');
	event.cookies.set(cookieName(), [random, sign(random), sign(random, username)].join('.'), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: isHttps(),
		maxAge: MAX_AGE_SECONDS
	});
}

export function forgetDevice(event: RequestEvent): void {
	event.cookies.delete(cookieName(), { path: '/' });
}

/** An ID for a browser somebody has signed in from before, under `username` if one is given. */
export function knownDevice(event: RequestEvent, username?: string): string | null {
	const [random, signature, nameSignature] = event.cookies?.get(cookieName())?.split('.') ?? [];
	if (!random || !matches(signature, sign(random))) return null;
	if (username !== undefined && !matches(nameSignature, sign(random, username))) return null;
	return random;
}
