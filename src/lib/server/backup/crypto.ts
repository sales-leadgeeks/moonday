import { createCipheriv, createDecipheriv, randomBytes, scrypt } from 'node:crypto';
import { z } from 'zod';

/**
 * A backup protected by a passphrase, independent of `ENCRYPTION_KEY`, so it can be restored on another
 * machine and is still private when the file is stored somewhere else. scrypt makes guessing slow;
 * AES-256-GCM hides the content and notices any change to it.
 */
const KIND = 'encrypted-backup';
const COST = { N: 2 ** 17, r: 8, p: 1 } as const;
/** Enough memory for the most expensive parameters a file may ask for. */
const MAX_MEMORY = 300 * 1024 * 1024;

const base64 = z.string().regex(/^[A-Za-z0-9+/]*={0,2}$/);
const envelopeSchema = z.object({
	app: z.object({ name: z.literal('MOONDAY'), kind: z.literal(KIND), version: z.literal(1) }),
	kdf: z.object({
		name: z.literal('scrypt'),
		// Bounded: the numbers come from the file, and decide how much work it can cause.
		N: z
			.number()
			.int()
			.min(2 ** 14)
			.max(2 ** 18),
		r: z.number().int().min(1).max(8),
		p: z.number().int().min(1).max(4),
		salt: base64
	}),
	cipher: z.object({ name: z.literal('aes-256-gcm'), iv: base64, tag: base64 }),
	data: base64
});

export type EncryptedBackup = z.infer<typeof envelopeSchema>;

export class WrongPassphraseError extends Error {
	constructor() {
		super('The passphrase does not open this backup, or the file was changed.');
		this.name = 'WrongPassphraseError';
	}
}

function deriveKey(
	passphrase: string,
	salt: Buffer,
	{ N, r, p }: { N: number; r: number; p: number }
): Promise<Buffer> {
	return new Promise((resolve, reject) => {
		// NFKC, so the same passphrase typed on another keyboard gives the same key.
		scrypt(passphrase.normalize('NFKC'), salt, 32, { N, r, p, maxmem: MAX_MEMORY }, (error, key) =>
			error ? reject(error) : resolve(key)
		);
	});
}

export function isEncryptedBackup(file: unknown): boolean {
	return (file as { app?: { kind?: unknown } } | null)?.app?.kind === KIND;
}

export async function encryptBackup(content: string, passphrase: string): Promise<EncryptedBackup> {
	const [salt, iv] = [randomBytes(16), randomBytes(12)];
	const cipher = createCipheriv('aes-256-gcm', await deriveKey(passphrase, salt, COST), iv);
	const data = Buffer.concat([cipher.update(content, 'utf8'), cipher.final()]);
	return {
		app: { name: 'MOONDAY', kind: KIND, version: 1 },
		kdf: { name: 'scrypt', ...COST, salt: salt.toString('base64') },
		cipher: {
			name: 'aes-256-gcm',
			iv: iv.toString('base64'),
			tag: cipher.getAuthTag().toString('base64')
		},
		data: data.toString('base64')
	};
}

/** Throws `WrongPassphraseError`; a changed file cannot be told from a wrong passphrase. */
export async function decryptBackup(file: unknown, passphrase: string): Promise<string> {
	const envelope = envelopeSchema.safeParse(file);
	if (!envelope.success) throw new WrongPassphraseError();
	const { kdf, cipher, data } = envelope.data;
	try {
		const key = await deriveKey(passphrase, Buffer.from(kdf.salt, 'base64'), kdf);
		const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(cipher.iv, 'base64'));
		const tag = Buffer.from(cipher.tag, 'base64');
		// A shortened tag would be easier to forge.
		if (tag.byteLength !== 16) throw new WrongPassphraseError();
		decipher.setAuthTag(tag);
		return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString(
			'utf8'
		);
	} catch {
		throw new WrongPassphraseError();
	}
}
