import { asc, isNotNull, sql } from 'drizzle-orm';
import { promiseWithTimeout } from '../ai/timeout';
import { logWarn } from '../logging';
import { db } from './client';
import { DecryptionError, EncryptionKeyError, inspect } from './encryption';
import { encryptedColumns } from './reencrypt';

const CHECK_TIMEOUT_MS = 5_000;
const SAMPLES_PER_COLUMN = 3;

/** Whether this process knows that the key belongs to the data. */
let verified = false;

/**
 * Refuses to go on when the configured key opens nothing of what is already encrypted. Carrying on
 * would show damage everywhere and, worse, mix new data under the wrong key into the old.
 *
 * One value that cannot be read is damage, not a wrong key, so it is reported and does not stop
 * anything. A database that cannot be reached is not this check's business; the check is then repeated
 * before the next thing that needs a user.
 */
export async function assertKeyMatchesData(): Promise<void> {
	let samples: Awaited<ReturnType<typeof sampleStoredValues>>;
	try {
		samples = await promiseWithTimeout(
			sampleStoredValues(),
			CHECK_TIMEOUT_MS,
			'Key check timed out.'
		);
	} catch {
		logWarn('database.key_check_skipped', { operation: 'key_check' });
		return;
	}
	const { values, unknown } = samples;

	let opened = 0;
	let unreadable = 0;
	for (const value of values) {
		try {
			// Text that was never encrypted opens with any key and says nothing about this one.
			if (inspect(value).protection !== 'plaintext') opened++;
		} catch (error) {
			if (!(error instanceof DecryptionError)) throw error;
			unreadable++;
		}
	}
	if (unreadable > 0 && opened === 0) {
		throw new EncryptionKeyError(
			'ENCRYPTION_KEY does not open the data in this database. Restore the key it was written with. ' +
				'To change keys, keep the old one as ENCRYPTION_KEY_PREVIOUS and run `bun run db:encrypt`.'
		);
	}
	// A table that cannot be read, for want of a right or a migration, says nothing about the key.
	verified = unknown === 0;
	if (!verified) {
		// Most often because the tables are not up to date.
		logWarn('database.key_check_incomplete', {
			operation: 'bun_run_db:migrate',
			count: unknown
		});
	}
	if (unreadable > 0) {
		logWarn('database.unreadable_values', { operation: 'key_check', count: unreadable });
	}
}

/** Whether the key is known to belong to the data. Until then nothing that is there may be encrypted with it. */
export const isKeyVerified = (): boolean => verified;

/** For everything that is about to read or write a user's data, in the server and the terminal client. */
export async function ensureKeyMatchesData(): Promise<void> {
	if (!verified) await assertKeyMatchesData();
}

/** By ID, which is random, so the sample is spread out and does not depend on what was written last. */
async function sampleStoredValues(): Promise<{ values: string[]; unknown: number }> {
	// When the database is not there, one question says so, and not twenty that all try again.
	await db.execute(sql`select 1`);
	const samples = await Promise.allSettled(
		encryptedColumns().map(({ table, id, column }) =>
			db
				.select({ raw: sql<string>`${column}` })
				.from(table)
				.where(isNotNull(column))
				.orderBy(asc(id))
				.limit(SAMPLES_PER_COLUMN)
		)
	);
	const read = samples.flatMap((sample) => (sample.status === 'fulfilled' ? [sample.value] : []));
	return { values: read.flat().map(({ raw }) => raw), unknown: samples.length - read.length };
}
