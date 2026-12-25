import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { env } from '$env/dynamic/private';
import { sql, type SQL } from 'drizzle-orm';
import postgres from 'postgres';
import { createDatabase, type DatabaseHandle } from '../../lib/server/db/connect';
import { isPgliteUrl } from '../../lib/server/db/db-guard';
import { DEFAULT_MIGRATIONS_FOLDER } from '../../lib/server/db/migrate';
import * as schema from '../../lib/server/db/schema';

export type Row = Record<string, unknown>;

export interface ScratchDatabase {
	handle: DatabaseHandle;
	rows(query: SQL | string): Promise<Row[]>;
	drop(): Promise<void>;
}

/** postgres-js returns the rows themselves, PGlite wraps them in `{ rows }`. */
async function readRows(handle: DatabaseHandle, query: SQL | string): Promise<Row[]> {
	const result = (await handle.db.execute(
		typeof query === 'string' ? sql.raw(query) : query
	)) as unknown;
	return Array.isArray(result) ? [...(result as Row[])] : (result as { rows: Row[] }).rows;
}

/** The engine the current run tests against: Postgres when DATABASE_URL points at one. */
export function scratchEngine(): 'postgres' | 'pglite' {
	const url = env.DATABASE_URL || process.env.DATABASE_URL || '';
	return /^postgres(ql)?:/.test(url) && !isPgliteUrl(url) ? 'postgres' : 'pglite';
}

/**
 * PGlite used to write the zone of the machine into a new data directory, and still goes by what is written
 * there. Since 0.5.17 it writes UTC, so a directory from before is made by hand.
 */
async function directoryFromAnotherZone(timeZone: string): Promise<string> {
	const directory = join(mkdtempSync(join(tmpdir(), 'moonday-zone-')), 'test');
	await (await createDatabase(`pglite:${directory}`, { schema, quiet: true })).close();
	const file = join(directory, 'postgresql.conf');
	const settings = readFileSync(file, 'utf8');
	const changed = settings.replace(/^timezone = .*$/m, `timezone = '${timeZone}'`);
	if (changed === settings) throw new Error('The data directory names no time zone.');
	writeFileSync(file, changed);
	return directory;
}

/**
 * An empty, unmigrated database that nothing else uses: a throwaway `..._test_scratch_...`
 * database on the configured Postgres server, or a private in-memory PGlite.
 */
export async function createScratchDatabase(
	engine: 'postgres' | 'pglite' = scratchEngine(),
	/** The zone the server is set to, as on a machine that is not in UTC. */
	timeZone?: string
): Promise<ScratchDatabase> {
	if (engine === 'pglite') {
		const directory = timeZone ? directoryFromAnotherZone(timeZone) : undefined;
		const handle = await createDatabase(directory ? `pglite:${await directory}` : 'pglite:memory', {
			schema,
			quiet: true
		});
		return {
			handle,
			rows: (query) => readRows(handle, query),
			drop: async () => {
				await handle.close();
				if (directory) rmSync(dirname(await directory), { recursive: true });
			}
		};
	}

	const baseUrl = env.DATABASE_URL || process.env.DATABASE_URL || '';
	const name = `moonday_test_scratch_${randomUUID().replaceAll('-', '')}`;
	const admin = async (statement: string) => {
		const client = postgres(baseUrl, { max: 1, onnotice: () => {} });
		try {
			await client.unsafe(statement);
		} finally {
			await client.end({ timeout: 5 });
		}
	};
	await admin(`create database "${name}"`);
	if (timeZone) await admin(`alter database "${name}" set timezone to '${timeZone}'`);
	const url = new URL(baseUrl);
	url.pathname = `/${name}`;
	const handle = await createDatabase(url.toString(), {
		schema,
		quiet: true,
		max: 1,
		// As the migration runner connects, so migrations see the server's own zone.
		keepServerTimeZone: true
	});
	return {
		handle,
		rows: (query) => readRows(handle, query),
		drop: async () => {
			await handle.close({ timeout: 5 });
			await admin(`drop database if exists "${name}" with (force)`);
		}
	};
}

type Journal = { entries: { idx: number; tag: string }[] };

export function readJournal(folder: string = DEFAULT_MIGRATIONS_FOLDER): Journal {
	return JSON.parse(readFileSync(join(folder, 'meta', '_journal.json'), 'utf8')) as Journal;
}

/** Copies the migrations folder with its journal cut after `tag`, to build an older database. */
export function migrationsUpTo(tag: string): { folder: string; remove(): void } {
	const folder = mkdtempSync(join(tmpdir(), 'moonday-migrations-'));
	cpSync(DEFAULT_MIGRATIONS_FOLDER, folder, { recursive: true });
	const journal = readJournal(folder);
	const last = journal.entries.findIndex((entry) => entry.tag === tag);
	if (last === -1) throw new Error(`No migration is tagged ${tag}`);
	journal.entries = journal.entries.slice(0, last + 1);
	writeFileSync(join(folder, 'meta', '_journal.json'), JSON.stringify(journal));
	return { folder, remove: () => rmSync(folder, { recursive: true, force: true }) };
}
