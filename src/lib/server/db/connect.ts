import {
	chmodSync,
	closeSync,
	existsSync,
	mkdirSync,
	openSync,
	readdirSync,
	readFileSync,
	rmSync,
	statfsSync,
	statSync,
	unlinkSync,
	writeFileSync,
	writeSync
} from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import type * as PgliteModule from '@electric-sql/pglite';
import type * as PgvectorModule from '@electric-sql/pglite-pgvector';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import type * as DrizzlePgliteModule from 'drizzle-orm/pglite';
import type * as DrizzleMigratorModule from 'drizzle-orm/migrator';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate as migratePostgres } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import { isPgliteUrl, pgliteTarget } from './db-guard';
// Type-only: this module must stay free of `$env` so the migration runner works under plain bun.
import type * as schema from './schema';

export type MoondaySchema = typeof schema;
export type MoondayDatabase = PgDatabase<PgQueryResultHKT, MoondaySchema>;
export type DatabaseKind = 'postgres' | 'pglite';

export interface DatabaseHandle {
	/** Where it is, if that is not this process. */
	hosts?: readonly string[];
	db: MoondayDatabase;
	kind: DatabaseKind;
	close(options?: { timeout?: number }): Promise<void>;
	migrate(migrationsFolder: string): Promise<void>;
	/** Leaves connections that no longer answer, and asks what comes next over new ones. */
	renew?(): void;
	/**
	 * Writes the files again with only what is still there. A deleted row otherwise stays in them until its place is
	 * needed. Only where the files are ours: a PostgreSQL server looks after its own (`docs/encryption.md`).
	 */
	forgetDeleted?(): Promise<void>;
	/** Whether the disk has less left than the database needs to go on (see `NEEDED_ON_DISK`). */
	isDiskFull?(more?: number): boolean;
	/** Makes the room of what was changed or deleted usable again. */
	tidyUp?(): Promise<void>;
	/** Whether `forgetDeleted` was asked for and has not been finished, also by a process before this one. */
	rewriteIsDue?(mark?: true): boolean;
}

export interface CreateDatabaseOptions {
	schema?: MoondaySchema;
	quiet?: boolean;
	max?: number;
	autoMigrate?: boolean;
	/**
	 * Every session runs in UTC, because times are stored without a zone and read as UTC. Only the
	 * migration runner keeps the server's own zone: migration 0013 needs to know it.
	 */
	keepServerTimeZone?: boolean;
}

export function createPostgresDatabase(
	url: string,
	options: CreateDatabaseOptions = {}
): DatabaseHandle {
	const { schema: schemaOption, quiet, max, keepServerTimeZone } = options;
	const connect = () =>
		postgres(url, {
			// Somebody is waiting for a page. When the database comes back, it is noticed within two seconds.
			connect_timeout: 10,
			// Nothing here is a PostgreSQL array. The driver would ask for their types over each new connection, and when that one is
			// lost just then, nobody catches it and the server ends.
			fetch_types: false,
			// The driver does not ask this when a proxy takes the connection and drops it because the database behind it is not
			// up yet. It tries again at once then, until the database is there.
			backoff: (attempts: number) => Math.min(3 ** attempts / 100, 2),
			...(keepServerTimeZone
				? {}
				: {
						connection: { TimeZone: 'UTC' },
						// So that those of an earlier client (`renew`) do not stay open until its time is up.
						idle_timeout: 60
					}),
			...(max ? { max } : {}),
			...(quiet ? { onnotice: () => {} } : {})
		});
	let client = connect();
	// The queries are made once, for whichever connections there are then.
	const current = new Proxy(client, {
		get: (_, name) => Reflect.get(client, name) as unknown,
		apply: (_, self, args) => Reflect.apply(client, self, args) as unknown
	});
	const db = schemaOption ? drizzle(current, { schema: schemaOption }) : drizzle(current);

	/** Those that did not answer any more, until whatever is only slow has had its time. */
	const silent = new Map<typeof client, NodeJS.Timeout>();
	return {
		db: db as unknown as MoondayDatabase,
		kind: 'postgres',
		// What the driver made of the URL and of PGHOST. It connects with the first query.
		get hosts() {
			return [client.options.path || client.options.host].flat();
		},
		close: async (closeOptions) => {
			for (const later of silent.values()) clearTimeout(later);
			// Those have been waited for long enough.
			const rest = [...silent.keys()].map((one) => one.end({ timeout: 1, ...closeOptions }));
			await Promise.all([client.end(closeOptions), ...rest]);
		},
		renew: () => {
			const before = client;
			client = connect();
			// It tells the driver how times are to be read, which belongs to the connections.
			drizzle(client);
			// Whatever is only slow has time to finish: bringing back a large backup is one transaction of some minutes.
			const later = setTimeout(() => {
				silent.delete(before);
				void before.end({ timeout: 1 }).catch(() => {});
			}, 600_000);
			later.unref();
			silent.set(before, later);
		},
		migrate: (migrationsFolder) =>
			migratePostgres(db as Parameters<typeof migratePostgres>[0], { migrationsFolder })
	};
}

// PGlite is a devDependency reached only through these non-static specifiers, so neither
// Vite nor adapter-node resolves or bundles it, and Postgres paths never execute it.
// Keep them plain string literals here (no imports, templates or computed values) and never
// enable constant inlining in vite.config.ts, or the bundlers could resolve them statically.
const PGLITE = '@electric-sql/pglite';
const PGVECTOR = '@electric-sql/pglite-pgvector';
const DRIZZLE_PGLITE = 'drizzle-orm/pglite';
const DRIZZLE_MIGRATOR = 'drizzle-orm/migrator';

/** Resolved lazily from the working directory on the PGlite path only (no asset URL). */
const PGLITE_MIGRATIONS_FOLDER = 'src/lib/server/db/migrations';

type PGliteInstance = InstanceType<typeof PgliteModule.PGlite>;

interface PgliteModules {
	PGlite: typeof PgliteModule.PGlite;
	vector: typeof PgvectorModule.vector;
	drizzle: typeof DrizzlePgliteModule.drizzle;
	readMigrationFiles: typeof DrizzleMigratorModule.readMigrationFiles;
}

async function loadPgliteModules(): Promise<PgliteModules> {
	const [pgliteModule, pgvectorModule, drizzleModule, migratorModule] = await Promise.all([
		import(/* @vite-ignore */ PGLITE) as Promise<typeof PgliteModule>,
		import(/* @vite-ignore */ PGVECTOR) as Promise<typeof PgvectorModule>,
		import(/* @vite-ignore */ DRIZZLE_PGLITE) as Promise<typeof DrizzlePgliteModule>,
		import(/* @vite-ignore */ DRIZZLE_MIGRATOR) as Promise<typeof DrizzleMigratorModule>
	]);
	return {
		PGlite: pgliteModule.PGlite,
		vector: pgvectorModule.vector,
		drizzle: drizzleModule.drizzle,
		readMigrationFiles: migratorModule.readMigrationFiles
	};
}

/** One open PGlite instance; file-backed ones are shared per data directory in this process. */
interface PgliteInstanceRecord {
	pg: PGliteInstance;
	modules: PgliteModules;
	/** Sibling lock file for file-backed directories; null in memory. */
	lockPath: string | null;
	/** The `exit` listener that removes the lock if the process ends without `close()`. */
	releaseOnExit: (() => void) | null;
	/** Set once auto-migration has started, so it runs once per instance. */
	migration: Promise<void> | null;
	closing: Promise<void> | null;
}

const CACHE_KEY = Symbol.for('moonday.pglite');

/**
 * Open promises keyed by resolved data directory. Kept on `globalThis` so Vite SSR module
 * re-evaluation (HMR) reuses the instance instead of opening the directory a second time.
 */
function pgliteCache(): Map<string, Promise<PgliteInstanceRecord>> {
	const holder = globalThis as typeof globalThis & {
		[CACHE_KEY]?: Map<string, Promise<PgliteInstanceRecord>>;
	};
	holder[CACHE_KEY] ??= new Map();
	return holder[CACHE_KEY];
}

function lockPathFor(dataDir: string): string {
	return `${dataDir}.lock`;
}

type LockState = { held: false } | { held: true; pid: number | null };

/** Reads an existing lock file. Unparsable counts as held; EPERM from the probe counts as alive. */
function readLockState(lockPath: string): LockState {
	let raw: string;
	try {
		raw = readFileSync(lockPath, 'utf8');
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { held: false };
		throw error;
	}
	let pid: unknown;
	try {
		pid = (JSON.parse(raw) as { pid?: unknown }).pid;
	} catch {
		return { held: true, pid: null };
	}
	if (typeof pid !== 'number' || !Number.isInteger(pid) || pid <= 0) {
		return { held: true, pid: null };
	}
	try {
		process.kill(pid, 0);
		return { held: true, pid };
	} catch (error) {
		const code = (error as NodeJS.ErrnoException).code;
		if (code === 'ESRCH') return { held: false };
		// EPERM: the process exists but belongs to someone else.
		return { held: true, pid };
	}
}

function alreadyOpenError(dataDir: string, pid: number | null): Error {
	return new Error(
		`PGlite data directory ${basename(dataDir)} is already open by process ${pid ?? 'unknown'} ` +
			'(for example `bun run dev`). Stop it first, or point DATABASE_URL at another directory. If that ' +
			'process has nothing to do with MOONDAY, the lock was left behind when the machine lost its power: ' +
			`delete ${basename(dataDir)}.lock next to the data directory and retry.`
	);
}

function tryCreateLock(lockPath: string): boolean {
	let fd: number;
	try {
		fd = openSync(lockPath, 'wx');
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'EEXIST') return false;
		throw error;
	}
	try {
		writeSync(
			fd,
			JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString(), cwd: process.cwd() })
		);
	} catch (error) {
		// On a full disk an empty file would stay, and look like somebody else's lock for ever.
		rmSync(lockPath, { force: true });
		throw error;
	} finally {
		closeSync(fd);
	}
	return true;
}

function takeoverPathFor(lockPath: string): string {
	return `${lockPath}.takeover`;
}

function takeoverTimeoutError(dataDir: string, pid: number | null): Error {
	return new Error(
		`PGlite data directory ${basename(dataDir)} is already open, or being taken over by process ` +
			`${pid ?? 'unknown'} (for example \`bun run dev\`). Stop it first, or point DATABASE_URL at ` +
			`another directory. If no other process is running, a takeover was interrupted: delete ` +
			`${basename(dataDir)}.lock.takeover next to the data directory and retry.`
	);
}

const sleep = (ms: number) => new Promise<void>((resolveSleep) => setTimeout(resolveSleep, ms));

export interface AcquirePgliteLockOptions {
	/** How long to wait for another process's stale-lock takeover to finish. */
	takeoverWaitMs?: number;
}

/**
 * Takes the sibling lock for a data directory, or throws if another live process holds it.
 *
 * A stale lock (dead pid) is replaced only while holding a second exclusive file,
 * `<dataDir>.lock.takeover`, so two processes that saw the same dead pid cannot both remove
 * and recreate the lock: the takeover holder re-reads the lock, removes it only if it is still
 * stale, and creates the new one with `wx`. Everything between taking and releasing the takeover
 * file is synchronous. A takeover file is never removed by anyone but its creator; one left by a
 * process killed mid-takeover makes this wait `takeoverWaitMs`, then fail with a clear error.
 * Exported for tests.
 */
export async function acquirePgliteLock(
	dataDir: string,
	options: AcquirePgliteLockOptions = {}
): Promise<string> {
	const lockPath = lockPathFor(dataDir);
	const takeoverPath = takeoverPathFor(lockPath);
	const deadline = Date.now() + (options.takeoverWaitMs ?? 2_000);

	for (;;) {
		if (tryCreateLock(lockPath)) return lockPath;

		const state = readLockState(lockPath);
		// A lock already held by this process without a cached instance is not ours to reuse.
		if (state.held) throw alreadyOpenError(dataDir, state.pid);

		if (tryCreateLock(takeoverPath)) {
			try {
				// Only takeover holders remove a lock they did not create, so what is read here stays
				// put until the unlink below.
				const current = readLockState(lockPath);
				if (current.held) throw alreadyOpenError(dataDir, current.pid);
				try {
					unlinkSync(lockPath);
				} catch (error) {
					if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
				}
				if (tryCreateLock(lockPath)) return lockPath;
				// A process that found no lock at all created one in between.
				const raced = readLockState(lockPath);
				throw alreadyOpenError(dataDir, raced.held ? raced.pid : null);
			} finally {
				removeLock(takeoverPath);
			}
		}

		// Another process is taking over (or died doing so): wait for it, then look again.
		if (Date.now() >= deadline) {
			const holder = readLockState(takeoverPath);
			throw takeoverTimeoutError(dataDir, holder.held ? holder.pid : null);
		}
		await sleep(20);
	}
}

function removeLock(lockPath: string): void {
	try {
		unlinkSync(lockPath);
	} catch {
		// Already gone.
	}
}

/**
 * Whether another process holds the lock for this PGlite data directory.
 * A lock held by this process counts as free (this process can use its own instance).
 */
export function isPgliteDirLocked(dataDir: string): boolean {
	const lockPath = lockPathFor(dataDir);
	if (!existsSync(lockPath)) return false;
	const state = readLockState(lockPath);
	return state.held && state.pid !== process.pid;
}

/**
 * Applies pending migrations with the same bookkeeping as drizzle's pg `dialect.migrate`
 * (`drizzle.__drizzle_migrations`, applied when `created_at` < the folder timestamp), but runs
 * each statement chunk with `exec`. PGlite's `query` uses the extended protocol, which rejects
 * a chunk holding several statements (e.g. `0003_add_traits.sql` has no breakpoints); `exec`
 * uses the simple protocol, as postgres-js does for parameterless queries.
 */
async function migratePgliteInstance(
	record: PgliteInstanceRecord,
	migrationsFolder: string
): Promise<void> {
	const { pg, modules } = record;
	const migrations = modules.readMigrationFiles({ migrationsFolder });
	await pg.exec('CREATE SCHEMA IF NOT EXISTS "drizzle"');
	await pg.exec(
		'CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)'
	);
	const { rows } = await pg.query<{ created_at: string | number | null }>(
		'select id, hash, created_at from "drizzle"."__drizzle_migrations" order by created_at desc limit 1'
	);
	const lastDbMigration = rows[0];
	await pg.transaction(async (tx) => {
		for (const migration of migrations) {
			if (!lastDbMigration || Number(lastDbMigration.created_at) < migration.folderMillis) {
				for (const statement of migration.sql) {
					await tx.exec(statement);
				}
				await tx.query(
					'insert into "drizzle"."__drizzle_migrations" ("hash", "created_at") values ($1, $2)',
					[migration.hash, migration.folderMillis]
				);
			}
		}
	});
}

/** PGlite creates its files so that every user of the machine may read them. Nobody else gets into the directory. */
function keepToOwner(dataDir: string): void {
	mkdirSync(dataDir, { recursive: true, mode: 0o700 });
	try {
		chmodSync(dataDir, 0o700);
	} catch (error) {
		// It may belong to somebody else who shares it on purpose, or the file system knows no permissions.
		console.warn(
			`PGlite: could not restrict ${basename(dataDir)} to its owner (${String(error)}).`
		);
	}
}

/**
 * The log of the database grows by 16 MB at a time. Without room for that, PGlite stops for good: some requests fail
 * from then on, or the whole program stands still. So nothing is written any more a little before that.
 */
const NEEDED_ON_DISK = 64 * 1024 * 1024;

function leftOnDisk(dataDir: string): number {
	try {
		const { bavail, blocks, bsize } = statfsSync(dataDir);
		// Not every file system says, and one without any blocks says nothing.
		return blocks === 0 ? Infinity : bavail * bsize;
	} catch {
		// Nobody is kept from writing for that.
		return Infinity;
	}
}

const sizeOf = (directory: string): number =>
	readdirSync(directory, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.reduce((sum, { parentPath, name }) => sum + statSync(join(parentPath, name)).size, 0);

/** A note next to the directory says that it is due, until it is done. */
function rewriting(pg: PGliteInstance, dataDir: string) {
	const note = `${dataDir}.rewrite-due`;
	const rewriteIsDue = (mark?: true) => {
		if (mark) writeFileSync(note, '');
		return existsSync(note);
	};
	const forgetDeleted = async () => {
		rewriteIsDue(true);
		// The new files stand next to the old ones for a while. Without the room for it the note stays, for the next start.
		if (leftOnDisk(dataDir) < sizeOf(dataDir) + NEEDED_ON_DISK) {
			// At least what is written next finds room in the files, and the log takes no more than it has to.
			await pg.exec('VACUUM');
			await pg.exec('CHECKPOINT');
			console.warn(
				'PGlite: the disk is too full to clear away what was deleted. It is done at a start with more room.'
			);
			return;
		}
		await rewritePgliteFiles(pg, dataDir);
		rmSync(note, { force: true });
	};
	const isDiskFull = (more = 0) => leftOnDisk(dataDir) < NEEDED_ON_DISK + more;
	// Every change leaves the row as it was before. A server clears that away by itself; here nobody else does.
	const tidyUp = async () => {
		if (!isDiskFull()) await pg.exec('VACUUM');
	};
	return { forgetDeleted, rewriteIsDue, isDiskFull, tidyUp };
}

async function rewritePgliteFiles(pg: PGliteInstance, dataDir: string): Promise<void> {
	await pg.exec('VACUUM FULL');
	// What was deleted is still in the log. A new one begins, and the checkpoint removes the old. Earlier
	// releases used old files again, so some may be waiting for their turn, full of old content: once for each.
	const waiting = readdirSync(join(dataDir, 'pg_wal')).filter((name) =>
		/^[0-9A-F]{24}$/.test(name)
	);
	for (let round = 0; round <= waiting.length; round++) {
		await pg.exec('SELECT pg_switch_wal()');
		await pg.exec('CHECKPOINT');
	}
}

async function openPgliteInstance(dataDir: string | null): Promise<PgliteInstanceRecord> {
	let lockPath: string | null = null;
	let releaseOnExit: (() => void) | null = null;
	if (dataDir !== null) {
		// Lock before PGlite touches the directory: a second process must fail, not open it.
		mkdirSync(dirname(dataDir), { recursive: true });
		lockPath = await acquirePgliteLock(dataDir);
		keepToOwner(dataDir);
		const heldLock = lockPath;
		releaseOnExit = () => removeLock(heldLock);
		process.once('exit', releaseOnExit);
	}

	let pg: PGliteInstance | null = null;
	try {
		const modules = await loadPgliteModules();
		pg = new modules.PGlite({
			dataDir: dataDir ?? 'memory://',
			extensions: { vector: modules.vector },
			// Old log files are deleted instead of being used again with their old content. From the very start: opening after
			// a crash already goes through the log.
			startParams: [...modules.PGlite.defaultStartParams, '-c', 'wal_recycle=off']
		});
		await pg.waitReady;
		await pg.exec('CREATE EXTENSION IF NOT EXISTS vector');
		// Earlier versions of PGlite started in the machine's zone, which stays available as the setting's `reset_val`.
		await pg.exec("SET TIME ZONE 'UTC'");
		return { pg, modules, lockPath, releaseOnExit, migration: null, closing: null };
	} catch (error) {
		if (pg && !pg.closed) await pg.close().catch(() => {});
		if (releaseOnExit) process.removeListener('exit', releaseOnExit);
		if (lockPath) removeLock(lockPath);
		if (dataDir && leftOnDisk(dataDir) < NEEDED_ON_DISK) {
			throw new Error(
				`The disk with ${dataDir} is full. Free some space and start MOONDAY again; what is in the database is still there.`,
				{ cause: error }
			);
		}
		throw error;
	}
}

const CLOSING_MS = 15_000;
const waitFor = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms).unref());

function closePgliteInstance(
	record: PgliteInstanceRecord,
	dataDir: string | null,
	opened: Promise<PgliteInstanceRecord>
): Promise<void> {
	record.closing ??= (async () => {
		if (dataDir !== null) {
			const cache = pgliteCache();
			if (cache.get(dataDir) === opened) cache.delete(dataDir);
		}
		// One that was stopped in the middle, by a full disk for example, never closes. The files are looked after at the next start.
		if (!record.pg.closed) await Promise.race([record.pg.close(), waitFor(CLOSING_MS)]);
		// Only after the directory is closed may another process take it over.
		if (record.releaseOnExit) process.removeListener('exit', record.releaseOnExit);
		if (record.lockPath) removeLock(record.lockPath);
	})();
	return record.closing;
}

export async function createPgliteDatabase(
	url: string,
	options: CreateDatabaseOptions = {}
): Promise<DatabaseHandle> {
	const target = pgliteTarget(url);
	const dataDir = target.memory ? null : target.dataDir;

	let opened: Promise<PgliteInstanceRecord>;
	if (dataDir === null) {
		opened = openPgliteInstance(null);
	} else {
		const cache = pgliteCache();
		const cached = cache.get(dataDir);
		if (cached) {
			opened = cached;
		} else {
			opened = openPgliteInstance(dataDir);
			cache.set(dataDir, opened);
			// A failed open must not poison the cache.
			opened.catch(() => {
				if (cache.get(dataDir) === opened) cache.delete(dataDir);
			});
		}
	}

	const record = await opened;
	const { drizzle: drizzlePglite } = record.modules;
	// Built per call so an HMR reload of schema.ts is honoured; the instance is shared.
	const db = options.schema
		? drizzlePglite(record.pg, { schema: options.schema })
		: drizzlePglite(record.pg);
	const migrate = (migrationsFolder: string) => migratePgliteInstance(record, migrationsFolder);

	if (options.autoMigrate) {
		record.migration ??= (async () => {
			await migrate(resolve(process.cwd(), PGLITE_MIGRATIONS_FOLDER));
			if (!options.quiet) {
				console.log(
					`PGlite: migrations up to date (${dataDir === null ? 'memory' : basename(dataDir)})`
				);
			}
		})();
		try {
			await record.migration;
		} catch (error) {
			record.migration = null;
			throw error;
		}
	}

	return {
		db: db as unknown as MoondayDatabase,
		kind: 'pglite',
		close: () => closePgliteInstance(record, dataDir, opened),
		migrate,
		...(dataDir === null ? {} : rewriting(record.pg, dataDir))
	};
}

/**
 * A query-less PGlite-flavoured handle for `vite build`: SvelteKit's analyse step evaluates
 * server modules, and this opens nothing, so the build never touches a PGlite directory.
 */
export async function mockPgliteDatabase(
	options: Pick<CreateDatabaseOptions, 'schema'> = {}
): Promise<DatabaseHandle> {
	const { drizzle: drizzlePglite } = (await import(
		/* @vite-ignore */ DRIZZLE_PGLITE
	)) as typeof DrizzlePgliteModule;
	const db = options.schema ? drizzlePglite.mock({ schema: options.schema }) : drizzlePglite.mock();
	return {
		db: db as unknown as MoondayDatabase,
		kind: 'pglite',
		close: async () => {},
		migrate: async () => {}
	};
}

export function createDatabase(
	url: string,
	options: CreateDatabaseOptions = {}
): DatabaseHandle | Promise<DatabaseHandle> {
	return isPgliteUrl(url)
		? createPgliteDatabase(url, options)
		: createPostgresDatabase(url, options);
}
