import { sql } from 'drizzle-orm';
import { logInfo, logWarn } from '../logging';
import { databaseKind, db, forgetDeleted, rewriteIsDue, tidyUp } from './client';
import type { MoondayDatabase } from './connect';
import { isKeyVerified } from './key-check';
import { encryptedColumns, reencryptColumn } from './reencrypt';

/** How today's values begin; see `encryption.ts`. */
const TODAY = '^v2\\.[0-9a-f]{8}\\.';

async function columnsWithARest(database: MoondayDatabase) {
	const found = [];
	for (const column of encryptedColumns()) {
		const [rest] = await database
			.select({ one: sql`1` })
			.from(column.table)
			.where(sql`${column.column} is not null and ${column.column} !~ ${TODAY}`)
			.limit(1);
		if (rest) found.push(column);
	}
	return found;
}

/**
 * Encrypts what earlier releases stored readable, or in an older format. Tells how many values that were. When it is
 * interrupted, the next start goes on; the same goes for writing the files again afterwards.
 */
export async function encryptReadableRest(database: MoondayDatabase = db): Promise<number> {
	const columns = await columnsWithARest(database);
	if (columns.length > 0) {
		rewriteIsDue(true);
		logInfo('database.encrypting_readable_values', { operation: 'encrypt_readable_rest' });
	}
	let count = 0;
	for (const column of columns) {
		const { plaintext, legacy_format } = await reencryptColumn(database, column);
		count += plaintext + legacy_format;
	}
	if (rewriteIsDue()) await forgetDeleted();
	if (count > 0) {
		logInfo('database.readable_values_encrypted', { operation: 'encrypt_readable_rest', count });
	}
	return count;
}

/**
 * After the start. The embedded database is one person's file, and whoever updates should not have to know that there is
 * a command for this. A PostgreSQL server is changed only by commands: a release that turns out to be bad can then still
 * be taken back. Never under a key that may not be the right one.
 */
export async function lookAfterReadableRest(): Promise<void> {
	if (!isKeyVerified()) return;
	if (databaseKind === 'pglite') {
		await encryptReadableRest();
		await tidyUp();
	} else if ((await columnsWithARest(db)).length > 0) {
		logWarn('database.readable_values_found', { operation: 'bun_run_db:encrypt' });
	}
}
