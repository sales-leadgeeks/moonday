import { building } from '$app/environment';
import { settleBackground } from '../background';
import * as schema from './schema';
import { getRuntimeEnvironment } from '../config/runtime';
import {
	createPgliteDatabase,
	createPostgresDatabase,
	mockPgliteDatabase,
	type DatabaseHandle,
	type DatabaseKind,
	type MoondayDatabase
} from './connect';
import { assertLocalDatabase } from '../net/outbound';
import { isPgliteUrl } from './db-guard';
import { DatabaseUnreachableError, isConnectionFailure, orUnreachable } from './errors';

const env = getRuntimeEnvironment();
const connectionString = env.DATABASE_URL;

if (!connectionString) {
	throw new Error('DATABASE_URL is not set. `bun run setup` writes a .env with one.');
}

// The terminal client keeps stdout clean for conversational output; migration
// notices stay visible for the web app and scripts.
const quiet = env.MOONDAY_CLI === '1';

// Postgres opens synchronously and never applies migrations here. A `pglite:` URL opens an
// in-process database that brings its own schema up to date (opt out with
// MOONDAY_PGLITE_AUTO_MIGRATE=0); during `vite build` it is a mock that opens nothing.
const handle: DatabaseHandle = isPgliteUrl(connectionString)
	? building
		? await mockPgliteDatabase({ schema })
		: await createPgliteDatabase(connectionString, {
				schema,
				quiet,
				autoMigrate: env.MOONDAY_PGLITE_AUTO_MIGRATE !== '0'
			})
	: createPostgresDatabase(connectionString, { schema, quiet });

if (!building && handle.hosts) await assertLocalDatabase(handle.hosts);

export const db: MoondayDatabase = handle.db;
if (handle.kind === 'postgres') {
	const transaction = db.transaction.bind(db);
	db.transaction = (work, config) =>
		transaction(work, config).catch((error: unknown) => {
			throw isConnectionFailure(error) ? new DatabaseUnreachableError(error) : error;
		});
}
export const databaseKind: DatabaseKind = handle.kind;

const ANSWERS_WITHIN_MS = 15_000;

/**
 * For the first question of a request: past the limit there is no database, instead of a page that waits for ever. The
 * embedded one is always there, and may have a long restore to finish first.
 */
export const withinReach = <T>(question: Promise<T>): Promise<T> =>
	databaseKind === 'postgres' ? orUnreachable(question, ANSWERS_WITHIN_MS, renewOnce) : question;

let renewedAt = -Infinity;
/** A tunnel that forgot its connections says so to nobody. Those who wait together get new ones together. */
function renewOnce(): void {
	if (performance.now() - renewedAt < ANSWERS_WITHIN_MS) return;
	renewedAt = performance.now();
	handle.renew?.();
}

/** Where the files are ours: whether the disk has so little left that writing `more` bytes would harm them. */
export const isDiskFull = (more = 0): boolean => handle.isDiskFull?.(more) ?? false;

/** Where the files are ours: they grow with every change until this was done. */
export const tidyUp = async (): Promise<void> => handle.tidyUp?.();

/** Where the files are ours, nothing that was deleted stays in them. */
export const forgetDeleted = async (): Promise<void> => handle.forgetDeleted?.();
/** Whether that still has to be done, also after a restart; with `true`, from now on. */
export const rewriteIsDue = (mark?: true): boolean => handle.rewriteIsDue?.(mark) ?? false;

/** Closes the database once the work that still uses it has ended. */
export async function closeDatabase(options?: { timeout?: number }): Promise<void> {
	await settleBackground();
	await handle.close(options);
}
