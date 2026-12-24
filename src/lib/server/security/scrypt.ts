import { scrypt } from 'node:crypto';

/** How much work one guess costs. The numbers are stored with every result, so they can be raised. */
export type ScryptCost = { N: number; r: number; p: number };
export const SCRYPT_COST: ScryptCost = { N: 2 ** 17, r: 8, p: 1 };

/** Enough for the most expensive parameters that are accepted anywhere. */
const MAX_MEMORY = 300 * 1024 * 1024;

/** One derivation needs 128 MB, so they wait for each other instead of adding up. */
let queue: Promise<unknown> = Promise.resolve();

export function deriveKey(secret: string, salt: Buffer, cost: ScryptCost): Promise<Buffer> {
	const derive = () =>
		new Promise<Buffer>((resolve, reject) => {
			// NFKC, so the same words typed on another keyboard give the same key.
			const normalized = secret.normalize('NFKC');
			scrypt(normalized, salt, 32, { ...cost, maxmem: MAX_MEMORY }, (error, key) =>
				error ? reject(error) : resolve(key)
			);
		});
	const result = queue.then(derive);
	queue = result.catch(() => {});
	return result;
}
