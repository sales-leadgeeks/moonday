import { json, type RequestEvent } from '@sveltejs/kit';
import { z } from 'zod';
import { isAIProviderError } from '../ai/errors';
import { classifyChatTurnError, httpStatusForChatTurnError } from '../chat/errors';
import { classifyDatabaseError } from '../db/errors';
import { DecryptionError } from '../db/encryption';
import { logError } from '../logging';

/**
 * The one error shape of the HTTP API: `{ error: { code, message } }`. The code is stable and is what
 * clients branch on and translate; the message is safe to show and never holds user content, provider
 * text or database details.
 */
export interface ApiErrorBody {
	error: { code: string; message: string };
}

/** Thrown by route handlers to answer with a specific error. */
export class ApiError extends Error {
	constructor(
		readonly status: number,
		readonly code: string,
		message: string,
		readonly headers?: Record<string, string>
	) {
		super(message);
		this.name = 'ApiError';
	}
}

export function notFound(what: string): ApiError {
	return new ApiError(404, 'NOT_FOUND', `${what} not found.`);
}

export function errorResponse(
	status: number,
	code: string,
	message: string,
	headers?: Record<string, string>
): Response {
	const body: ApiErrorBody = { error: { code, message } };
	return json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

/** What a client sees when a handler fails in a way it did not foresee. */
export interface UnexpectedFailure {
	code: string;
	message: string;
}

const DEFAULT_FAILURE: UnexpectedFailure = {
	code: 'INTERNAL_SERVER_ERROR',
	message: 'Something went wrong. Please try again.'
};

function validationMessage(error: z.ZodError): string {
	return error.issues
		.map(({ path, message }) => (path.length ? `${path.join('.')}: ${message}` : message))
		.join(', ');
}

/** Drizzle wraps what a column's decoder throws, so the cause is looked at as well. */
function isDecryptionError(error: unknown): boolean {
	return (
		error instanceof DecryptionError ||
		(error instanceof Error && error.cause instanceof DecryptionError)
	);
}

/** Turns anything a handler throws into the API error shape, logging only what is unexpected. */
export function failureResponse(
	error: unknown,
	context: { operation: string; event: RequestEvent; failure?: UnexpectedFailure }
): Response {
	if (error instanceof ApiError) {
		return errorResponse(error.status, error.code, error.message, error.headers);
	}
	if (error instanceof z.ZodError) {
		return errorResponse(400, 'VALIDATION_ERROR', validationMessage(error));
	}

	// The client has gone; there is no failure to report and nobody to report it to.
	if (context.event.request?.signal?.aborted) return new Response(null, { status: 499 });

	logError('api.request_failed', error, {
		route: context.event.route?.id ?? undefined,
		operation: context.operation
	});
	if (classifyDatabaseError(error) === 'unreachable') {
		return errorResponse(
			503,
			'DATABASE_UNAVAILABLE',
			'MOONDAY cannot reach its database right now. Nothing was lost; please try again in a moment.'
		);
	}
	if (isDecryptionError(error)) {
		return errorResponse(
			500,
			'DECRYPTION_FAILED',
			'Some saved data cannot be read with the current encryption key. Nothing was changed.'
		);
	}
	if (isAIProviderError(error)) {
		const { code, message } = classifyChatTurnError(error);
		return errorResponse(httpStatusForChatTurnError(code), code, message);
	}
	const { code, message } = context.failure ?? DEFAULT_FAILURE;
	return errorResponse(500, code, message);
}
