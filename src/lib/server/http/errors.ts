import { say } from '$lib/server/messages';
import type { missing } from '$lib/server/messages/refusals';
// Types only: the terminal client uses this too, and a release has no SvelteKit for it.
import type { RequestEvent } from '@sveltejs/kit';
import { z } from 'zod';
import { isAIProviderError } from '../ai/errors';
import { classifyChatTurnError, httpStatusForChatTurnError } from '../chat/errors';
import { classifyDatabaseError } from '../db/errors';
import { EncryptionKeyError } from '../db/encryption';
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

export function notFound(what: keyof typeof missing): ApiError {
	return new ApiError(404, 'NOT_FOUND', say.missing[what]);
}

export function errorResponse(
	status: number,
	code: string,
	message: string,
	headers?: Record<string, string>
): Response {
	const body: ApiErrorBody = { error: { code, message } };
	return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

/** What a client sees when a handler fails in a way it did not foresee. */
export interface UnexpectedFailure {
	code: string;
	/** Read when it happens, in the language of that request. */
	message: () => string;
}

const DEFAULT_FAILURE: UnexpectedFailure = {
	code: 'INTERNAL_SERVER_ERROR',
	message: () => say.refusals.somethingWrong
};

/** How Zod begins what it says by itself. Those need the name of the field; our own words are for people. */
const ZOD_WORDS = /^(?:Invalid|Too (?:big|small)|Unrecognized)/;

function validationMessage(error: z.ZodError): string {
	return error.issues
		.map(({ path, message }) =>
			path.length && ZOD_WORDS.test(message) ? `${path.join('.')}: ${message}` : message
		)
		.join(', ');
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
		return errorResponse(503, 'DATABASE_UNAVAILABLE', say.refusals.databaseUnreachable);
	}
	if (error instanceof EncryptionKeyError) {
		return errorResponse(500, 'ENCRYPTION_KEY_INVALID', say.refusals.wrongKey);
	}
	if (isAIProviderError(error)) {
		const { code, message } = classifyChatTurnError(error);
		return errorResponse(httpStatusForChatTurnError(code), code, message);
	}
	const { code, message } = context.failure ?? DEFAULT_FAILURE;
	return errorResponse(500, code, message());
}
