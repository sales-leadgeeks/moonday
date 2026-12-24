/**
 * `bun run setup`: creates `.env` from the example with a fresh encryption key. An existing `.env`
 * keeps everything it has; only a missing key is filled in, and a key that is there is never replaced.
 */
import { randomBytes } from 'node:crypto';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const KEY_LINE = /^ENCRYPTION_KEY=.*$/m;
const existed = existsSync('.env');
const environment = readFileSync(existed ? '.env' : '.env.example', 'utf8');
const current = KEY_LINE.exec(environment)?.[0]
	.replace(/^ENCRYPTION_KEY=/, '')
	.replace(/["']/g, '');

if (current?.trim()) {
	console.log('.env already has an ENCRYPTION_KEY; nothing was changed.');
} else {
	// 24 random bytes are 32 base64url characters, the exact length the key must have.
	const line = `ENCRYPTION_KEY="${randomBytes(24).toString('base64url')}"`;
	const updated = KEY_LINE.test(environment)
		? environment.replace(KEY_LINE, line)
		: `${environment.trimEnd()}\n${line}\n`;
	writeFileSync('.env', updated, { mode: 0o600 });
	chmodSync('.env', 0o600);
	console.log(`${existed ? 'Added a new ENCRYPTION_KEY to' : 'Created'} .env.`);
	console.log('Keep a copy of the key somewhere safe: without it, your saved data cannot be read.');
}
