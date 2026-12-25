import { and, asc, eq, getTableColumns, getTableName, gt, is, isNotNull, sql } from 'drizzle-orm';
import { PgCustomColumn, PgTable, type PgColumn } from 'drizzle-orm/pg-core';
import type { MoondayDatabase } from './connect';
import { DecryptionError, encrypt, inspect, type Protection } from './encryption';
import * as schema from './schema';

/**
 * Brings every encrypted column up to the current key and format. The same pass serves two purposes:
 * encrypting text that an earlier release stored readable, and finishing a key rotation.
 *
 * Progress is the data itself: a value that is already current is skipped, so the pass can be stopped
 * at any point and started again. Each value is replaced only if it still is what was read, so it is
 * safe while the application is running.
 */

type EncryptedColumn = {
	table: PgTable;
	id: PgColumn;
	column: PgColumn;
	key: string;
	name: string;
};

export type ColumnReport = { name: string } & Record<Protection | 'unreadable', number>;

export type ReencryptOptions = {
	/** Only count; change nothing. */
	check?: boolean;
	batchSize?: number;
	/** Called after each batch, mainly so a test can interrupt between two. */
	onBatch?: (progress: ColumnReport) => void;
};

/** Found through the schema, so a new encrypted column is covered without being listed anywhere. */
export function encryptedColumns(): EncryptedColumn[] {
	return (Object.values(schema) as unknown[])
		.filter((entry): entry is PgTable => is(entry, PgTable))
		.flatMap((table) => {
			const columns = getTableColumns(table) as Record<string, PgColumn>;
			return Object.entries(columns)
				.filter(([, column]) => is(column, PgCustomColumn))
				.map(([key, column]) => ({
					table,
					id: columns.id,
					column,
					key,
					name: `${getTableName(table)}.${column.name}`
				}));
		});
}

export async function reencryptColumn(
	db: MoondayDatabase,
	{ table, id, column, key, name }: EncryptedColumn,
	{ check = false, batchSize = 200, onBatch }: ReencryptOptions = {}
): Promise<ColumnReport> {
	const report: ColumnReport = {
		name,
		current: 0,
		previous_key: 0,
		legacy_format: 0,
		plaintext: 0,
		unreadable: 0
	};
	// The raw value, past the column's own decryption.
	const raw = sql<string>`${column}`;
	let after: string | undefined;

	while (true) {
		const rows = (await db
			.select({ id, raw })
			.from(table)
			.where(and(isNotNull(column), after === undefined ? undefined : gt(id, after)))
			.orderBy(asc(id))
			.limit(batchSize)) as Array<{ id: string; raw: string }>;
		if (rows.length === 0) return report;

		for (const [index, row] of rows.entries()) {
			// The embedded database works in this process, where somebody may be waiting for a page.
			if (index % 10 === 9) await new Promise((resolve) => setImmediate(resolve));
			let value: ReturnType<typeof inspect>;
			try {
				value = inspect(row.raw);
			} catch (error) {
				if (!(error instanceof DecryptionError)) throw error;
				report.unreadable++;
				continue;
			}
			report[value.protection]++;
			if (check || value.protection === 'current') continue;
			await db
				.update(table)
				.set({ [key]: sql`${encrypt(value.text)}` })
				.where(and(eq(id, row.id), eq(raw, row.raw)));
		}
		after = rows.at(-1)!.id;
		onBatch?.(report);
	}
}

export async function reencryptAll(
	db: MoondayDatabase,
	options: ReencryptOptions = {}
): Promise<ColumnReport[]> {
	const reports: ColumnReport[] = [];
	for (const column of encryptedColumns()) {
		reports.push(await reencryptColumn(db, column, options));
	}
	return reports;
}
