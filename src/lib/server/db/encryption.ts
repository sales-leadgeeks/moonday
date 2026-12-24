import crypto from 'node:crypto';
import { getRuntimeVariable } from '../config/runtime';
import { logWarn } from '../logging';

/**
 * AES-256-GCM for personal text at rest. Three kinds of value can be in a column:
 *
 * - `v2.<key id>.<iv>:<tag>:<data>`, what is written now. The key ID is a short hash of the key: it
 *   says which key a value needs without revealing anything about it, which makes rotation possible.
 * - `<iv>:<tag>:<data>` in hex, written by earlier releases with no hint of the key.
 * - Plain text, from before a column was encrypted.
 *
 * All three can be read. `bun run db:encrypt` turns the last two, and values under the previous key,
 * into the first.
 */
const VERSION = 'v2';
const V2_VALUE = /^v2\.([0-9a-f]{8})\.([\w-]{16}):([\w-]{22}):([\w-]*)$/;
const V2_PREFIX = /^v2\.[0-9a-f]{8}\./;
const LEGACY_VALUE = /^([0-9a-f]{24}):([0-9a-f]{32}):((?:[0-9a-f]{2})*)$/i;
const KEY_BYTES = 32;

type EncryptionKey = { id: string; bytes: Buffer };

export class EncryptionKeyError extends Error {
	readonly code = 'ENCRYPTION_KEY_INVALID' as const;

	constructor(message: string) {
		super(message);
		this.name = 'EncryptionKeyError';
	}
}

/** A value is encrypted, but no configured key opens it: the key is wrong or the data was altered. */
export class DecryptionError extends Error {
	readonly code = 'DECRYPTION_FAILED' as const;

	constructor(readonly reason: 'unknown_key' | 'not_authentic') {
		super('A stored value could not be decrypted with the configured key.');
		this.name = 'DecryptionError';
	}
}

const parsedKeys = new Map<string, EncryptionKey>();

function parseKey(name: string, value: string): EncryptionKey {
	const known = parsedKeys.get(value);
	if (known) return known;
	const bytes = Buffer.from(value, 'utf8');
	if (bytes.byteLength !== KEY_BYTES) {
		throw new EncryptionKeyError(`${name} must be exactly 32 bytes`);
	}
	const id = crypto.createHash('sha256').update('moonday-key-id:').update(bytes).digest('hex');
	const key = { id: id.slice(0, 8), bytes };
	parsedKeys.set(value, key);
	return key;
}

// A test-only key override to simulate key issues during testing
let testKeyOverride: string | undefined | null = null;
let testPreviousKey: string | undefined;

/**
 * Sets a temporary key override for testing purposes.
 * Pass null to clear the override.
 */
export function setTestKeyOverride(key: string | undefined | null, previousKey?: string) {
	testKeyOverride = key;
	testPreviousKey = previousKey;
}

function keys(): { current: EncryptionKey; previous?: EncryptionKey } {
	const overridden = testKeyOverride !== null;
	const current = overridden
		? testKeyOverride
		: getRuntimeVariable('ENCRYPTION_KEY') ||
			// Suites that do not care about the key still store encrypted rows.
			(getRuntimeVariable('NODE_ENV') === 'test' ? 'abcdefghijklmnopqrstuvwxyz123456' : undefined);
	const previous = overridden ? testPreviousKey : getRuntimeVariable('ENCRYPTION_KEY_PREVIOUS');
	if (!current) {
		throw new EncryptionKeyError(
			'ENCRYPTION_KEY is not defined. Run `bun run setup` to create one, and keep a copy: without it, saved data cannot be read.'
		);
	}
	return {
		current: parseKey('ENCRYPTION_KEY', current),
		previous: previous ? parseKey('ENCRYPTION_KEY_PREVIOUS', previous) : undefined
	};
}

/** Throws a clear error when the configured keys cannot be used. */
export function assertEncryptionKeys(): void {
	keys();
}

/** Encrypts text under the current key. The same text gives a different value every time. */
export function encrypt(text: string): string {
	const { id, bytes } = keys().current;
	const iv = crypto.randomBytes(12);
	const header = `${VERSION}.${id}`;
	const cipher = crypto.createCipheriv('aes-256-gcm', bytes, iv);
	cipher.setAAD(Buffer.from(header));
	const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
	const encode = (part: Buffer) => part.toString('base64url');
	return `${header}.${encode(iv)}:${encode(cipher.getAuthTag())}:${encode(data)}`;
}

function open(
	key: EncryptionKey,
	parts: { iv: Buffer; tag: Buffer; data: Buffer; header?: string }
): string {
	try {
		const decipher = crypto.createDecipheriv('aes-256-gcm', key.bytes, parts.iv);
		if (parts.header) decipher.setAAD(Buffer.from(parts.header));
		decipher.setAuthTag(parts.tag);
		return Buffer.concat([decipher.update(parts.data), decipher.final()]).toString('utf8');
	} catch {
		throw new DecryptionError('not_authentic');
	}
}

/** Reads any stored value. Text that was never encrypted comes back unchanged. */
export function decrypt(value: string): string {
	return inspect(value).text;
}

/** Shown in place of a value that cannot be read. */
export const UNREADABLE_TEXT = '[could not decrypt]';

/**
 * Reads a value for the application. One damaged value must not take everything around it down with
 * it, so it is replaced and reported. A key that opens nothing at all is caught by the key check.
 */
export function decryptOrPlaceholder(value: string): string {
	try {
		return decrypt(value);
	} catch (error) {
		if (!(error instanceof DecryptionError)) throw error;
		logWarn('database.unreadable_value', { operation: 'decrypt', code: error.reason });
		return UNREADABLE_TEXT;
	}
}

/** How a stored value is protected; `db:encrypt` acts on everything but `current`. */
export type Protection = 'current' | 'previous_key' | 'legacy_format' | 'plaintext';

/** Reads a value together with how it was protected. Throws `DecryptionError` like `decrypt`. */
export function inspect(value: string): { text: string; protection: Protection } {
	const { current, previous } = keys();
	const v2 = V2_VALUE.exec(value);
	if (v2) {
		const [, id, iv, tag, data] = v2;
		const key = [current, previous].find((candidate) => candidate?.id === id);
		if (!key) throw new DecryptionError('unknown_key');
		const decode = (part: string) => Buffer.from(part, 'base64url');
		const text = open(key, {
			iv: decode(iv),
			tag: decode(tag),
			data: decode(data),
			header: `${VERSION}.${id}`
		});
		return { text, protection: key === current ? 'current' : 'previous_key' };
	}

	// Cut short or altered: showing it as if it were text would hide the damage.
	if (V2_PREFIX.test(value)) throw new DecryptionError('not_authentic');

	const legacy = LEGACY_VALUE.exec(value);
	if (legacy) {
		const [iv, tag, data] = legacy.slice(1).map((part) => Buffer.from(part, 'hex'));
		try {
			return { text: open(current, { iv, tag, data }), protection: 'legacy_format' };
		} catch (error) {
			if (!previous) throw error;
			return { text: open(previous, { iv, tag, data }), protection: 'previous_key' };
		}
	}
	return { text: value, protection: 'plaintext' };
}
