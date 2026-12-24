import { isNotNull, sql } from 'drizzle-orm';
import { promiseWithTimeout } from '../ai/timeout';
import { logWarn } from '../logging';
import { db } from './client';
import { DecryptionError, decrypt, EncryptionKeyError } from './encryption';
import { conversations, memories, messages, userProfiles } from './schema';

const CHECK_TIMEOUT_MS = 5_000;

/**
 * Stops the server when the configured key does not open the data that is already there. Starting
 * anyway would show errors everywhere and, worse, mix new data under the wrong key into the old.
 * A database that cannot be reached is not this check's business; readiness reports that.
 */
export async function assertKeyMatchesData(): Promise<void> {
	const samples = [
		{ table: messages, column: messages.content },
		{ table: memories, column: memories.content },
		{ table: conversations, column: conversations.title },
		{ table: userProfiles, column: userProfiles.name }
	];
	let values: string[];
	try {
		values = await promiseWithTimeout(
			Promise.all(
				samples.map(async ({ table, column }) => {
					const [row] = await db
						.select({ raw: sql<string>`${column}` })
						.from(table)
						.where(isNotNull(column))
						.limit(1);
					return row?.raw;
				})
			).then((rows) => rows.filter((value) => value !== undefined)),
			CHECK_TIMEOUT_MS,
			'The encryption key check timed out.'
		);
	} catch {
		logWarn('database.key_check_skipped', { operation: 'startup' });
		return;
	}
	try {
		values.forEach(decrypt);
	} catch (error) {
		if (!(error instanceof DecryptionError)) throw error;
		throw new EncryptionKeyError(
			'ENCRYPTION_KEY does not open the data in this database. Restore the key it was written with. ' +
				'To change keys, keep the old one as ENCRYPTION_KEY_PREVIOUS and run `bun run db:encrypt`.'
		);
	}
}
