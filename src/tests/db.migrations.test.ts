import { afterEach, describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { eq } from 'drizzle-orm';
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

describe.skipIf(!databaseAvailable)('session time zone', () => {
	it(
		'is UTC for the application, wherever the server is',
		async () => {
			const { db, closeDatabase } = await import('../lib/server/db/client');
			const { users } = await import('../lib/server/db/schema');
			const [user] = await db.insert(users).values({ displayName: 'Clock' }).returning();
			expect(Math.abs(user.createdAt.getTime() - Date.now())).toBeLessThan(60_000);
			await db.delete(users).where(eq(users.id, user.id));
			await closeDatabase();
		},
		TIMEOUT
	);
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
		'keeps the newest of duplicated reflections and vectors when they become unique',
		async () => {
			const database = await scratch();
			const older = migrationsUpTo(RELEASE_0010);
			try {
				await database.handle.migrate(older.folder);
			} finally {
				older.remove();
			}
			for (const insert of RELEASE_0010_INSERTS) await database.rows(insert);
			await database.rows(`
				insert into daily_reflections (user_id, date, mood_summary, updated_at)
				select user_id, date, 'Newest', now() + interval '1 hour' from daily_reflections`);
			await database.rows(`
				insert into memory_embeddings (memory_id, embedding, created_at)
				select memory_id, embedding, now() + interval '1 hour' from memory_embeddings`);
			const [{ id: newestVector }] = await database.rows(
				'select id from memory_embeddings order by created_at desc limit 1'
			);

			await database.handle.migrate(DEFAULT_MIGRATIONS_FOLDER);

			expect(await database.rows('select mood_summary from daily_reflections')).toEqual([
				{ mood_summary: 'Newest' }
			]);
			expect(await database.rows('select id from memory_embeddings')).toEqual([
				{ id: newestVector }
			]);
		},
		TIMEOUT
	);

	it(
		'corrects times that a server outside UTC wrote in its own zone, once',
		async () => {
			const database = await createScratchDatabase(scratchEngine(), 'Asia/Jakarta');
			open.push(database);
			const older = migrationsUpTo('0012_provider_attempts');
			try {
				await database.handle.migrate(older.folder);
			} finally {
				older.remove();
			}
			// What release 0010 stored at 14:28 UTC on a machine at UTC+7.
			for (const insert of RELEASE_0010_INSERTS) await database.rows(insert);
			for (const table of RELEASE_0010_TABLES.filter((name) => name !== 'user_profiles')) {
				await database.rows(`update ${table} set created_at = '2026-12-24 21:28:00'`);
			}
			await database.rows(`update memories set updated_at = '2026-12-24 21:28:00'`);
			// Renamed two minutes later by the application, which always used UTC.
			await database.rows(`update conversations set updated_at = '2026-12-24 14:30:00'`);

			await database.handle.migrate(DEFAULT_MIGRATIONS_FOLDER);
			await database.handle.migrate(DEFAULT_MIGRATIONS_FOLDER);

			const time = async (query: string) => (await database.rows(query))[0].at;
			const text = (table: string, column = 'created_at') =>
				time(`select to_char(${column}, 'YYYY-MM-DD HH24:MI') as at from ${table} limit 1`);
			for (const table of ['messages', 'conversations', 'memories', 'ai_provider_logs']) {
				expect(await text(table), table).toBe('2026-12-24 14:28');
			}
			expect(await text('memories', 'updated_at')).toBe('2026-12-24 14:28');
			expect(await text('conversations', 'updated_at')).toBe('2026-12-24 14:30');
			// Check-ins were dated by the application and were right all along.
			expect(await text('mood_logs')).toBe('2026-12-24 21:28');
		},
		TIMEOUT
	);

	it('indexes every foreign key', { timeout: 30_000 }, async () => {
		const database = await scratch();
		await database.handle.migrate(DEFAULT_MIGRATIONS_FOLDER);
		// Without one, deleting a parent row scans the whole child table.
		const unindexed = await database.rows(`
			select c.conrelid::regclass::text as table_name, a.attname as column_name
			from pg_constraint c
			join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
			where c.contype = 'f' and c.connamespace = 'public'::regnamespace
				and not exists (
					select 1 from pg_index i where i.indrelid = c.conrelid and i.indkey[0] = c.conkey[1]
				)`);
		expect(unindexed).toEqual([]);
	});

	it(
		'upgrades a database at 0010 and keeps every value it held',
		async () => {
			// A server in UTC; the correction for others has its own test.
			const database = await createScratchDatabase(scratchEngine(), 'UTC');
			open.push(database);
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
