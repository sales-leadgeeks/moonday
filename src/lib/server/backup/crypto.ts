import { say } from '$lib/server/messages';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { deriveKey, SCRYPT_COST } from '../security/scrypt';

/**
 * A backup protected by a passphrase, independent of `ENCRYPTION_KEY`, so it can be restored on another
 * machine and is still private when the file is stored somewhere else. scrypt makes guessing slow;
 * AES-256-GCM hides the content and notices any change to it.
 */
const KIND = 'encrypted-backup';

const base64 = z.string().regex(/^[A-Za-z0-9+/]*={0,2}$/);
const envelopeSchema = z.object({
	app: z.object({ name: z.literal('MOONDAY'), kind: z.literal(KIND), version: z.literal(1) }),
	kdf: z.object({
		name: z.literal('scrypt'),
		// The numbers come from the file and decide how much work it causes: never more than our own.
		N: z
			.number()
			.int()
			.min(2 ** 14)
			.max(SCRYPT_COST.N),
		r: z.number().int().min(1).max(SCRYPT_COST.r),
		p: z.number().int().min(1).max(SCRYPT_COST.p),
		salt: base64
	}),
	cipher: z.object({ name: z.literal('aes-256-gcm'), iv: base64, tag: base64 }),
	data: base64
});

export type EncryptedBackup = z.infer<typeof envelopeSchema>;

export class WrongPassphraseError extends Error {
	constructor() {
		super(say.refusals.wrongPassphrase);
		this.name = 'WrongPassphraseError';
	}
}

export function isEncryptedBackup(file: unknown): boolean {
	return (file as { app?: { kind?: unknown } } | null)?.app?.kind === KIND;
}

export async function encryptBackup(content: string, passphrase: string): Promise<EncryptedBackup> {
	const [salt, iv] = [randomBytes(16), randomBytes(12)];
	const cipher = createCipheriv(
		'aes-256-gcm',
		await deriveKey(passphrase, salt, SCRYPT_COST, 'backup'),
		iv
	);
	const data = Buffer.concat([cipher.update(content, 'utf8'), cipher.final()]);
	return {
		app: { name: 'MOONDAY', kind: KIND, version: 1 },
		kdf: { name: 'scrypt', ...SCRYPT_COST, salt: salt.toString('base64') },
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
		const key = await deriveKey(passphrase, Buffer.from(kdf.salt, 'base64'), kdf, 'backup');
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
