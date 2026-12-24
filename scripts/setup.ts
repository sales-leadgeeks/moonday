/**
 * `bun run setup`: creates `.env` from the example with a fresh encryption key. An existing `.env`
 * keeps everything it has; only a missing key is filled in, and a key that is there is never replaced.
 */
import { randomBytes } from 'node:crypto';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

/** Every way of writing the line that Bun reads, so an existing key is never overlooked. */
const KEY_LINE = /^[ \t]*(?:export[ \t]+)?ENCRYPTION_KEY[ \t]*[=:][ \t]*(.*)$/gm;
const EMPTY_VALUE = /^(["'`]?)\s*\1\s*(#.*)?$/;

const existed = existsSync('.env');
const environment = readFileSync(existed ? '.env' : '.env.example', 'utf8');
const values = [...environment.matchAll(KEY_LINE)].map(([, value]) => value.trim());

if (values.some((value) => !EMPTY_VALUE.test(value))) {
	console.log('.env already has an ENCRYPTION_KEY; nothing was changed.');
} else {
	// 24 random bytes are 32 base64url characters, the exact length the key must have.
	const line = `ENCRYPTION_KEY="${randomBytes(24).toString('base64url')}"`;
	let written = false;
	let updated = environment.replace(KEY_LINE, () => {
		if (written) return '';
		written = true;
		return line;
	});
	if (!written) updated = `${environment.trimEnd()}\n${line}\n`;
	writeFileSync('.env', updated, { mode: 0o600 });
	chmodSync('.env', 0o600);
	console.log(`${existed ? 'Added a new ENCRYPTION_KEY to' : 'Created'} .env.`);
	console.log('Keep a copy of the key somewhere safe: without it, your saved data cannot be read.');
}
