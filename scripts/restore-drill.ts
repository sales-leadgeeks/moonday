/**
 * A backup is only as good as the day it is brought back. This writes an invented person into a database of
 * its own, backs it up the way `docs/backup.md` says, loses the database, and brings everything back:
 *
 * 1. from the database backup, compared row by row, opened with the key and refused without it;
 * 2. from the encrypted file of the Privacy page, on another installation with another key.
 *
 *     bun run drill                        # invented data, on the kind of database DATABASE_URL names
 *     bun run drill -- --dump=my.dump      # can this dump of yours be restored, and does your key open it?
 *
 * It creates its databases next to the one in DATABASE_URL and removes them again. Yours is never opened.
 */
import '../src/cli/env-shim';
import { spawnSync } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { sql } from 'drizzle-orm';
import postgres from 'postgres';
import type { UserBackup } from '../src/lib/server/backup/format';

const PASSPHRASE = 'an invented passphrase for the drill';

class DrillFailed extends Error {}
const must = (condition: boolean, problem: string) => {
	if (!condition) throw new DrillFailed(problem);
};

// ——— Steps, each in a process of its own, because the database belongs to a process ———

/** One line for every table: how many rows it has and a hash over all of them. */
async function fingerprint(): Promise<Record<string, string>> {
	const { db } = await import('../src/lib/server/db/client');
	const rowsOf = async (query: ReturnType<typeof sql>) => {
		const result = (await db.execute(query)) as unknown;
		return (Array.isArray(result) ? result : (result as { rows: unknown[] }).rows) as Record<
			string,
			string
		>[];
	};
	const tables = await rowsOf(
		sql`select table_schema, table_name from information_schema.tables
			where table_schema in ('public', 'drizzle') and table_type = 'BASE TABLE' order by 1, 2`
	);
	const prints: Record<string, string> = {};
	for (const { table_schema, table_name } of tables) {
		const [row] = await rowsOf(
			sql`select count(*) || ' rows, ' || coalesce(md5(string_agg(line, chr(10) order by line)), '-') as print
				from (select t::text as line from ${sql.identifier(table_schema)}.${sql.identifier(table_name)} t) lines`
		);
		prints[`${table_schema}.${table_name}`] = row.print;
	}
	return prints;
}

/** What the backup file holds, without what says when and by whom it was made. */
function contentsOf({ exportedAt, ...backup }: UserBackup & { exportedAt: string }) {
	void exportedAt;
	return JSON.parse(JSON.stringify(backup)) as unknown;
}

const STEPS: Record<string, (folder: string) => Promise<unknown>> = {
	/** Somebody with something in every table, and their file from the Privacy page. */
	async fill(folder) {
		const { insertFullUser } = await import('../src/tests/helpers/full-user');
		const { collectUserExport } = await import('../src/lib/server/db/queries/export');
		const { encryptBackup } = await import('../src/lib/server/backup/crypto');
		const id = await insertFullUser({ login: { username: 'mira', role: 'owner' } });
		await insertFullUser({ mark: 'of somebody else' });
		const backup = await collectUserExport(id);
		const file = await encryptBackup(JSON.stringify(backup), PASSPHRASE);
		writeFileSync(join(folder, 'mira.json'), JSON.stringify(file));
		return { tables: await fingerprint(), contents: contentsOf(backup as never) };
	},
	fingerprint,
	/** Every text there is, or the reason why the key does not fit. */
	async open() {
		const { db } = await import('../src/lib/server/db/client');
		const { assertKeyMatchesData } = await import('../src/lib/server/db/key-check');
		const { reencryptAll } = await import('../src/lib/server/db/reencrypt');
		try {
			await assertKeyMatchesData();
		} catch (error) {
			return { refused: (error as Error).name };
		}
		const reports = await reencryptAll(db, { check: true });
		const total = (key: 'current' | 'unreadable') =>
			reports.reduce((sum, report) => sum + report[key], 0);
		// An old dump has values in the older formats, which can be read just as well.
		const opened = total('current') + total('previous_key') + total('legacy_format');
		return { opened, unreadable: total('unreadable') };
	},
	/** The file from the Privacy page, on a new installation. */
	async restore(folder) {
		const { decryptBackup } = await import('../src/lib/server/backup/crypto');
		const { readBackup } = await import('../src/lib/server/backup/format');
		const { restoreBackup } = await import('../src/lib/server/db/queries/restore');
		const { collectUserExport } = await import('../src/lib/server/db/queries/export');
		const { getOrCreateLocalUser } = await import('../src/lib/server/db/queries/users');
		const file: unknown = JSON.parse(readFileSync(join(folder, 'mira.json'), 'utf8'));
		const backup = readBackup(JSON.parse(await decryptBackup(file, PASSPHRASE)));
		const { id } = await getOrCreateLocalUser();
		await restoreBackup(id, backup, { mode: 'replace' });
		return contentsOf((await collectUserExport(id)) as never);
	}
};

const RESULT = 'drill-result:';

function step<Result>(name: string, url: string, key: string, folder = ''): Result {
	const run = spawnSync(process.execPath, [import.meta.filename, `--step=${name}`, folder], {
		env: { ...process.env, DATABASE_URL: url, ENCRYPTION_KEY: key, ENCRYPTION_KEY_PREVIOUS: '' },
		encoding: 'utf8',
		maxBuffer: 256 * 1024 * 1024
	});
	const line = run.stdout.split('\n').find((candidate) => candidate.startsWith(RESULT));
	if (run.status !== 0 || !line) throw new DrillFailed(`“${name}” failed:\n${run.stderr.trim()}`);
	return JSON.parse(line.slice(RESULT.length)) as Result;
}

// ——— The two kinds of database ———

interface Installation {
	create(name: string): Promise<string>;
	/** Backs up one database, loses it, and brings the backup back as another one. */
	loseAndRestore(from: string, to: string, folder: string): Promise<string>;
	removeAll(): Promise<void>;
}

function runTool(tool: 'pg_dump' | 'pg_restore', args: string[], url: string) {
	const target = new URL(url);
	const password = decodeURIComponent(target.password);
	// In the list of processes everybody on the machine can read the arguments.
	target.password = '';
	const run = spawnSync(tool, [...args, `--dbname=${target}`], {
		env: { ...process.env, ...(password ? { PGPASSWORD: password } : {}) },
		encoding: 'utf8'
	});
	if (run.error) {
		throw new DrillFailed(
			`${tool} is not here. Install the PostgreSQL client tools, at least as new as the server.`
		);
	}
	if (run.status !== 0) throw new DrillFailed(`${tool} failed:\n${run.stderr.trim()}`);
}

async function onPostgres(
	base: string
): Promise<Installation & { load(dump: string): Promise<string> }> {
	const { runMigrations } = await import('../src/lib/server/db/migrate');
	const prefix = `moonday_test_drill_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
	const admin = postgres(base, { max: 1, onnotice: () => {} });
	const created = new Set<string>();
	const urlOf = (name: string) => {
		const url = new URL(base);
		url.pathname = `/${prefix}_${name}`;
		return url.toString();
	};
	const createEmpty = async (name: string) => {
		await admin.unsafe(`create database "${prefix}_${name}"`);
		created.add(name);
		return urlOf(name);
	};
	const drop = async (name: string) => {
		await admin.unsafe(`drop database if exists "${prefix}_${name}" with (force)`);
		created.delete(name);
	};
	const load = async (dump: string, name = 'loaded') => {
		const url = await createEmpty(name);
		runTool('pg_restore', ['--exit-on-error', '--no-owner', '--no-privileges', dump], url);
		await runMigrations({ connectionString: url });
		return url;
	};
	return {
		async create(name) {
			const url = await createEmpty(name);
			await runMigrations({ connectionString: url });
			return url;
		},
		async loseAndRestore(from, to, folder) {
			const dump = join(folder, 'moonday.dump');
			runTool('pg_dump', ['--format=custom', `--file=${dump}`], urlOf(from));
			await drop(from);
			return load(dump, to);
		},
		load,
		async removeAll() {
			for (const name of created) await drop(name);
			await admin.end({ timeout: 5 });
		}
	};
}

/** With PGlite the database is a directory, and its backup a copy made while nothing has it open. */
function onPglite(folder: string): Installation {
	const pathOf = (name: string) => join(folder, `test-${name}`);
	const urlOf = (name: string) => `pglite:${pathOf(name)}`;
	return {
		create: async (name) => urlOf(name),
		async loseAndRestore(from, to) {
			cpSync(pathOf(from), pathOf('copy'), { recursive: true });
			rmSync(pathOf(from), { recursive: true });
			cpSync(pathOf('copy'), pathOf(to), { recursive: true });
			return urlOf(to);
		},
		removeAll: async () => {}
	};
}

// ——— The drill ———

const newKey = () => randomBytes(24).toString('base64');
const passed = (text: string) => console.log(`  ✓ ${text}`);
type Opened = { opened?: number; unreadable?: number; refused?: string };

async function drill(installation: Installation, folder: string) {
	const key = newKey();
	const before = await installation.create('before');
	const { tables, contents } = step<{ tables: Record<string, string>; contents: unknown }>(
		'fill',
		before,
		key,
		folder
	);
	const empty = Object.entries(tables).filter(([, print]) => print.startsWith('0 '));
	passed(
		`somebody with something in ${Object.keys(tables).length - empty.length} of ${Object.keys(tables).length} tables` +
			(empty.length ? ` (empty: ${empty.map(([name]) => name).join(', ')})` : '')
	);

	const after = await installation.loseAndRestore('before', 'after', folder);
	passed('backed up, lost and restored');
	const restored = step<Record<string, string>>('fingerprint', after, key);
	const different = [...new Set([...Object.keys(tables), ...Object.keys(restored)])].filter(
		(name) => tables[name] !== restored[name]
	);
	must(different.length === 0, `These tables came back different: ${different.join(', ')}`);
	passed('every row of every table is as it was, and no migration is missing');

	const opened = step<Opened>('open', after, key);
	must(Boolean(opened.opened) && opened.unreadable === 0, 'Not every text can be read.');
	passed(`all ${opened.opened} encrypted texts can be read with the key`);
	const locked = step<Opened>('open', after, newKey());
	must(locked.refused === 'EncryptionKeyError', 'The backup opened without its key.');
	passed('without the key it stays closed, and MOONDAY says so');

	const elsewhere = await installation.create('elsewhere');
	const again = step<unknown>('restore', elsewhere, newKey(), folder);
	must(isDeepStrictEqual(again, contents), 'The file from the Privacy page came back different.');
	passed('the encrypted file from the Privacy page brings all of it to another installation');
}

async function checkDump(url: string, key: string) {
	const tables = step<Record<string, string>>('fingerprint', url, key);
	for (const [name, print] of Object.entries(tables)) {
		if (name.startsWith('public.'))
			console.log(`    ${name.slice(7).padEnd(24)} ${print.split(',')[0]}`);
	}
	passed('the dump can be restored and brought up to this version');
	const opened = step<Opened>('open', url, key);
	must(
		!opened.refused,
		'ENCRYPTION_KEY does not open this dump. It needs the key it was written with.'
	);
	must(opened.unreadable === 0, `${opened.unreadable} texts cannot be read with ENCRYPTION_KEY.`);
	passed(`${opened.opened} encrypted texts can be read with your ENCRYPTION_KEY`);
}

const argument = (name: string) =>
	process.argv.find((value) => value.startsWith(`--${name}=`))?.slice(name.length + 3);

const stepName = argument('step');
if (stepName) {
	const { closeDatabase } = await import('../src/lib/server/db/client');
	const result = await STEPS[stepName](process.argv.at(-1)!);
	await closeDatabase();
	console.log(RESULT + JSON.stringify(result));
} else {
	const base = process.env.DATABASE_URL?.trim() || 'pglite:';
	const isPostgres = /^postgres(ql)?:/.test(base);
	const dump = argument('dump');
	const folder = mkdtempSync(join(tmpdir(), 'moonday-drill-'));
	let installation: Installation | undefined;
	try {
		console.log(`Restore drill on ${isPostgres ? 'PostgreSQL' : 'PGlite'}`);
		if (dump) {
			must(isPostgres, 'A dump needs a PostgreSQL server: set DATABASE_URL.');
			must(
				Boolean(process.env.ENCRYPTION_KEY),
				'Set the ENCRYPTION_KEY the dump was written with.'
			);
			const server = await onPostgres(base);
			installation = server;
			await checkDump(await server.load(dump), process.env.ENCRYPTION_KEY!);
		} else {
			installation = isPostgres ? await onPostgres(base) : onPglite(folder);
			await drill(installation, folder);
		}
		console.log('Passed.');
	} catch (error) {
		console.error(`  ✗ ${error instanceof DrillFailed ? error.message : (error as Error).stack}`);
		process.exitCode = 1;
	} finally {
		await installation?.removeAll();
		rmSync(folder, { recursive: true, force: true });
	}
}
