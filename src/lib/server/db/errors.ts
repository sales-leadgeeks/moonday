import { DrizzleQueryError } from 'drizzle-orm';

/**
 * Tells database failures apart without reading their messages: a query error's message contains the
 * query parameters, which can be user content.
 */
export type DatabaseErrorKind = 'unreachable' | 'query';

const UNREACHABLE_CODES = new Set([
	'ECONNREFUSED',
	'ECONNRESET',
	'ENOTFOUND',
	'EAI_AGAIN',
	'ETIMEDOUT',
	'EPIPE',
	// postgres-js
	'CONNECT_TIMEOUT',
	'CONNECTION_CLOSED',
	'CONNECTION_ENDED',
	'CONNECTION_DESTROYED'
]);

/** SQLSTATE classes that mean "no usable server": connection exceptions and operator shutdown. */
const UNREACHABLE_SQLSTATE = /^(08\w{3}|57P0[1-3]|53300)$/;
const SQLSTATE = /^[0-9A-Z]{5}$/;

/** A transaction that could not even begin. The driver's own error does not say that it was about the database. */
export class DatabaseUnreachableError extends Error {
	constructor(cause: unknown) {
		super('The database cannot be reached.', { cause });
		this.name = 'DatabaseUnreachableError';
	}
}

/** Something in front of the database, such as a tunnel, can take a connection and never answer. */
export async function orUnreachable<T>(
	question: Promise<T>,
	limitMs: number,
	onSilence?: () => void
): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const limit = new Promise<never>((_, reject) => {
		timer = setTimeout(() => {
			reject(new DatabaseUnreachableError(new Error('No answer in time.')));
			onSilence?.();
		}, limitMs);
	});
	return Promise.race([question, limit]).finally(() => clearTimeout(timer));
}

type ErrorLike = { name?: unknown; code?: unknown; cause?: unknown; errors?: unknown };

/** By class: Drizzle's error does not set its name. */
const isQueryError = (link: unknown): boolean => link instanceof DrizzleQueryError;

function* errorChain(error: unknown): Generator<ErrorLike> {
	let current = error as ErrorLike | undefined;
	for (let depth = 0; current && typeof current === 'object' && depth < 6; depth++) {
		yield current;
		// `net` reports a refused dual-stack connection as an AggregateError.
		if (Array.isArray(current.errors)) yield* current.errors as ErrorLike[];
		current = current.cause as ErrorLike | undefined;
	}
}

export function classifyDatabaseError(error: unknown): DatabaseErrorKind | null {
	if (error instanceof DatabaseUnreachableError) return 'unreachable';
	let sawQuery = false;
	let unreachable = false;
	for (const link of errorChain(error)) {
		if (isQueryError(link) || link.name === 'PostgresError') sawQuery = true;
		if (typeof link.code !== 'string') continue;
		if (link.code.startsWith('CONNECT') || UNREACHABLE_SQLSTATE.test(link.code))
			return 'unreachable';
		if (UNREACHABLE_CODES.has(link.code)) unreachable = true;
		else if (SQLSTATE.test(link.code)) sawQuery = true;
	}
	// A bare ECONNREFUSED may come from an AI provider or a local service; only one raised by a query
	// is about the database.
	if (!sawQuery) return null;
	return unreachable ? 'unreachable' : 'query';
}

/** What a new row belongs to is not there any more. */
export const isMissingParent = (error: unknown): boolean =>
	[...errorChain(error)].some(({ code }) => code === '23503');

/** No such table, no such column. */
const MISSING_IN_SCHEMA = new Set(['42P01', '42703']);

/**
 * What may be printed about a failed query, or `null` when no query failed. Never the message or the
 * cause's message: both can repeat the query's parameters. The statement itself only has placeholders.
 */
export function describeQueryError(
	error: unknown,
	{ isMigrating = false }: { isMigrating?: boolean } = {}
): string | null {
	const links = [...errorChain(error)];
	const failed = links.find(isQueryError) as DrizzleQueryError | undefined;
	if (!failed) return null;
	const code = links.find((link) => typeof link.code === 'string')?.code;
	const suffix = code ? ` (${code})` : '';
	if (classifyDatabaseError(error) === 'unreachable') {
		return `The database cannot be reached${suffix}.`;
	}
	// To somebody who does just that, the statement says more.
	if (!isMigrating && typeof code === 'string' && MISSING_IN_SCHEMA.has(code)) {
		return `The database is older than this version of MOONDAY${suffix}. Run \`bun run db:migrate\`.`;
	}
	return `A database query failed${suffix}: ${failed.query.trim().slice(0, 200)}`;
}

/** Whether a driver says that there is no server, as opposed to an answer it did not like. */
export function isConnectionFailure(error: unknown): boolean {
	return [...errorChain(error)].some(
		({ code }) => typeof code === 'string' && UNREACHABLE_CODES.has(code)
	);
}
