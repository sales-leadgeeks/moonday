import { afterEach, describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { generateDrizzleJson, generateMigration, type DrizzleSnapshotJSON } from 'drizzle-kit/api';
import * as schema from '../lib/server/db/schema';
import { DEFAULT_MIGRATIONS_FOLDER } from '../lib/server/db/migrate';
import { databaseAvailable } from './helpers/database';
import {
	createScratchDatabase,
	migrationsUpTo,
	readJournal,
	scratchEngine,
	type Row,
	type ScratchDatabase
} from './helpers/scratch-database';
import {
	RELEASE_0010,
	RELEASE_0010_INSERTS,
	RELEASE_0010_TABLES
} from './helpers/release-0010-data';

const TIMEOUT = 120_000;
const metaFolder = join(DEFAULT_MIGRATIONS_FOLDER, 'meta');
const EMPTY_SNAPSHOT_ID = '00000000-0000-0000-0000-000000000000';

function readSnapshot(file: string): DrizzleSnapshotJSON {
	return JSON.parse(readFileSync(join(metaFolder, file), 'utf8')) as DrizzleSnapshotJSON;
}

const snapshotFiles = readdirSync(metaFolder)
	.filter((file) => file.endsWith('_snapshot.json'))
	.sort();

/** The parts of the catalog that must match, independent of column and constraint order. */
async function describeCatalog(database: ScratchDatabase): Promise<Record<string, Row[]>> {
	return {
		columns: await database.rows(`
			select c.relname as table_name, a.attname as column_name,
				format_type(a.atttypid, a.atttypmod) as type, a.attnotnull as not_null,
				pg_get_expr(d.adbin, d.adrelid) as default_value
			from pg_attribute a
			join pg_class c on c.oid = a.attrelid and c.relkind = 'r'
			join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
			left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
			where a.attnum > 0 and not a.attisdropped
			order by 1, 2`),
		constraints: await database.rows(`
			select conrelid::regclass::text as table_name, conname as name,
				pg_get_constraintdef(oid) as definition
			from pg_constraint
			where connamespace = 'public'::regnamespace and contype in ('p', 'u', 'f', 'c')
			order by 1, 2`),
		indexes: await database.rows(`
			select tablename as table_name, indexname as name, indexdef as definition
			from pg_indexes where schemaname = 'public'
			order by 1, 2`)
	};
}

describe('migration snapshots', () => {
	it('ends with a snapshot for the newest migration, in one unbroken chain', () => {
		const newest = readJournal().entries.at(-1);
		expect(snapshotFiles.at(-1)).toBe(`${String(newest?.idx).padStart(4, '0')}_snapshot.json`);

		let previousId = EMPTY_SNAPSHOT_ID;
		for (const file of snapshotFiles) {
			const snapshot = readSnapshot(file);
			expect(snapshot.prevId, file).toBe(previousId);
			previousId = snapshot.id;
		}
	});

	it('matches schema.ts, so generating with no schema change yields no migration', async () => {
		const newest = readSnapshot(snapshotFiles.at(-1)!);
		const current = generateDrizzleJson(schema as unknown as Record<string, unknown>, newest.id);
		expect(await generateMigration(newest, current)).toEqual([]);
	});
});

describe.skipIf(!databaseAvailable)(`migrations on ${scratchEngine()}`, () => {
	const open: ScratchDatabase[] = [];
	const scratch = async () => {
		const database = await createScratchDatabase();
		open.push(database);
		return database;
	};

	afterEach(async () => {
		for (const database of open.splice(0)) await database.drop();
	});

	it(
		'builds the database schema.ts describes when starting from nothing',
		async () => {
			const migrated = await scratch();
			await migrated.handle.migrate(DEFAULT_MIGRATIONS_FOLDER);
			// Applying again must be a no-op.
			await migrated.handle.migrate(DEFAULT_MIGRATIONS_FOLDER);

			const declared = await scratch();
			await declared.rows('create extension if not exists vector');
			const empty = generateDrizzleJson({});
			const current = generateDrizzleJson(schema as unknown as Record<string, unknown>, empty.id);
			for (const statement of await generateMigration(empty, current)) {
				await declared.rows(statement);
			}

			expect(await describeCatalog(migrated)).toEqual(await describeCatalog(declared));
		},
		TIMEOUT
	);

	it(
		'upgrades a database at 0010 and keeps every value it held',
		async () => {
			const database = await scratch();
			const older = migrationsUpTo(RELEASE_0010);
			try {
				await database.handle.migrate(older.folder);
			} finally {
				older.remove();
			}
			for (const insert of RELEASE_0010_INSERTS) await database.rows(insert);

			const before = new Map<string, Row[]>();
			for (const table of RELEASE_0010_TABLES) {
				before.set(table, await database.rows(`select * from ${table} order by id`));
			}

			await database.handle.migrate(DEFAULT_MIGRATIONS_FOLDER);

			for (const table of RELEASE_0010_TABLES) {
				const expected = before.get(table)!;
				expect(expected.length, table).toBeGreaterThan(0);
				const rows = await database.rows(`select * from ${table} order by id`);
				expect(rows, table).toMatchObject(expected);
			}
		},
		TIMEOUT
	);
});
