import { randomBytes, timingSafeEqual } from 'node:crypto';
import { deriveKey, SCRYPT_COST, type ScryptCost } from '../security/scrypt';

/** `scrypt$<N>$<r>$<p>$<salt>$<key>`; the cost is part of the value, so it can change over time. */
const STORED = /^scrypt\$(\d+)\$(\d+)\$(\d+)\$([\w-]{22})\$([\w-]{43})$/;

export async function hashPassword(
	password: string,
	cost: ScryptCost = SCRYPT_COST
): Promise<string> {
	const salt = randomBytes(16);
	const key = await deriveKey(password, salt, cost);
	const { N, r, p } = cost;
	return ['scrypt', N, r, p, salt.toString('base64url'), key.toString('base64url')].join('$');
}

/** Never throws for a value it cannot read: that is simply not a password that fits. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const match = STORED.exec(stored);
	if (!match) return false;
	const [N, r, p] = match.slice(1, 4).map(Number);
	const expected = Buffer.from(match[5], 'base64url');
	const actual = await deriveKey(password, Buffer.from(match[4], 'base64url'), { N, r, p });
	return expected.byteLength === actual.byteLength && timingSafeEqual(expected, actual);
}

/** Whether a stored value was made with a cost that is no longer the current one. */
export function isOutdatedHash(stored: string): boolean {
	const { N, r, p } = SCRYPT_COST;
	return !stored.startsWith(`scrypt$${N}$${r}$${p}$`);
}

let decoy: Promise<string> | undefined;

/**
 * Takes as long as checking a real password. Without it, the time an answer takes would tell which
 * names have an account.
 */
export async function pretendToVerify(password: string): Promise<false> {
	decoy ??= hashPassword(randomBytes(16).toString('hex'));
	await verifyPassword(password, await decoy);
	return false;
}
