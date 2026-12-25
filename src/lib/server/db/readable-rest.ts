import { sql } from 'drizzle-orm';
import { logInfo } from '../logging';
import { db, forgetDeleted } from './client';
import type { MoondayDatabase } from './connect';
import { encryptedColumns, reencryptColumn } from './reencrypt';

/** How today's values begin; see `encryption.ts`. */
const TODAY = '^v2\\.[0-9a-f]{8}\\.';

/**
 * Earlier releases stored much of it readable, or in an older format. Whoever updates should not have to know that
 * there is a command for that (`bun run db:encrypt`, which also finishes the change of a key). Tells how many values
 * were encrypted. When it is interrupted, the next start goes on.
 */
export async function encryptReadableRest(database: MoondayDatabase = db): Promise<number> {
	let count = 0;
	for (const column of encryptedColumns()) {
		const [rest] = await database
			.select({ one: sql`1` })
			.from(column.table)
			.where(sql`${column.column} is not null and ${column.column} !~ ${TODAY}`)
			.limit(1);
		if (!rest) continue;
		const { plaintext, legacy_format } = await reencryptColumn(database, column);
		count += plaintext + legacy_format;
	}
	if (count > 0) {
		await forgetDeleted();
		logInfo('database.readable_values_encrypted', { operation: 'encrypt_readable_rest', count });
	}
	return count;
}
