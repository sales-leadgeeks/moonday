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

type ErrorLike = { name?: unknown; code?: unknown; cause?: unknown; errors?: unknown };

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
	let sawQuery = false;
	let unreachable = false;
	for (const link of errorChain(error)) {
		if (link.name === 'DrizzleQueryError' || link.name === 'PostgresError') sawQuery = true;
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
