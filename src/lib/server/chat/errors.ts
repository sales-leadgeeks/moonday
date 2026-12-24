import { isAIProviderError } from '../ai/errors';
import { classifyDatabaseError } from '../db/errors';
import { safeErrorMessage } from '../security/redaction';

export type ChatTurnError = { code: string; message: string; detail?: string };

interface ErrorLike {
	message?: string;
	status?: number;
	code?: string;
}

/** Turns any failure of a turn into a stable code and a message that is safe to show. */
export function classifyChatTurnError(error: unknown): ChatTurnError {
	const e = error as ErrorLike;
	const message = e?.message || '';
	const databaseFailure = classifyDatabaseError(error);
	if (databaseFailure) {
		// Decided first and without the message: a query error quotes its parameters, which are the
		// user's words, and could therefore look like any other failure below.
		return {
			code: databaseFailure === 'unreachable' ? 'DATABASE_UNAVAILABLE' : 'DATABASE_ERROR',
			message:
				databaseFailure === 'unreachable'
					? 'MOONDAY cannot reach its database right now. Nothing was lost; please try again in a moment.'
					: 'A database error occurred. Your history is safe, but we could not complete this action.',
			detail: 'The database query failed.'
		};
	}
	if (e?.code === 'ENCRYPTION_KEY_INVALID') {
		return {
			code: e.code,
			message:
				'Your saved data cannot be read with the current encryption key. Nothing was changed.'
		};
	}
	if (e?.code === 'CONVERSATION_CHANGED') {
		return {
			code: e.code,
			message:
				'This conversation was deleted or replaced while MOONDAY was answering, so the reply was not saved.'
		};
	}
	const detail = safeErrorMessage(error);
	if (isAIProviderError(error) && error.advice) {
		return { code: 'LOCAL_MODEL_UNAVAILABLE', message: error.advice, detail };
	}
	if (e?.code === 'INVALID_DEFAULT_PROVIDER' || e?.code === 'INVALID_MODEL') {
		return {
			code: 'CONFIGURATION_ERROR',
			message: `Local AI configuration is invalid. ${safeErrorMessage(message)}`,
			detail
		};
	}
	if (e?.code === 'CAPABILITY_DISABLED' || e?.code === 'CAPABILITY_REQUEST_INVALID') {
		return {
			code: e.code,
			message: 'This chat request is not authorized to use that capability.',
			detail
		};
	}
	// Prefer provider status codes over free-form response text. A provider can
	// mention an unavailable model in an auth or billing response, but the status
	// is the more reliable classification signal.
	if (e?.status === 401 || e?.status === 403) {
		return {
			code: 'PROVIDER_AUTH_ERROR',
			message:
				'AI provider credentials are missing or invalid. Check the API keys in your .env file.',
			detail
		};
	}
	if (e?.status === 402) {
		return {
			code: 'PROVIDER_BILLING_ERROR',
			message:
				'The AI provider rejected the request (balance or billing issue). Try another provider.',
			detail
		};
	}
	if (e?.status === 404) {
		return {
			code: 'MODEL_UNAVAILABLE',
			message:
				'The configured model or provider endpoint was not found. Check the model setting or override with --model.',
			detail
		};
	}
	if (e?.status === 429) {
		return {
			code: 'AI_PROVIDER_RATE_LIMIT',
			message: 'AI provider rate limit reached. Please wait a moment before trying again.',
			detail
		};
	}
	if (e?.status === 504) {
		return {
			code: 'AI_PROVIDER_TIMEOUT',
			message: 'The AI companion is taking too long to respond. Please try again.',
			detail
		};
	}
	if (e?.status !== undefined && e.status >= 500) {
		return {
			code: 'AI_PROVIDER_UNAVAILABLE',
			message:
				'The selected AI provider is temporarily unavailable. Check your connection, then retry or choose another provider.',
			detail
		};
	}
	if (
		/request too large|context length|maximum context|context window|too many tokens|reduce your message/i.test(
			message
		)
	) {
		return {
			code: 'CONTEXT_TOO_LARGE',
			message:
				'The input is too large for the model. Reduce the piped input or file size and try again.',
			detail
		};
	}
	if (message.includes('timeout') || message.includes('Timeout')) {
		return {
			code: 'AI_PROVIDER_TIMEOUT',
			message: 'The AI companion is taking too long to respond. Please try again.',
			detail
		};
	}
	if (message.includes('rate limit') || message.includes('Rate Limit')) {
		return {
			code: 'AI_PROVIDER_RATE_LIMIT',
			message: 'AI provider rate limit reached. Please wait a moment before trying again.',
			detail
		};
	}
	if (message.includes('Payment Required') || message.includes('Insufficient Balance')) {
		return {
			code: 'PROVIDER_BILLING_ERROR',
			message:
				'The AI provider rejected the request (balance or billing issue). Try another provider.',
			detail
		};
	}
	if (message.includes('API_KEY')) {
		return {
			code: 'PROVIDER_AUTH_ERROR',
			message:
				'AI provider credentials are missing or invalid. Check the API keys in your .env file.',
			detail
		};
	}
	if (/does not exist|not have access|model_not_found|no such model|invalid model/i.test(message)) {
		return {
			code: 'MODEL_UNAVAILABLE',
			message:
				'The configured model is unavailable. Check DEFAULT_AI_MODEL, or override with --model.',
			detail
		};
	}
	if (
		message.includes('network error') ||
		message.includes('fetch failed') ||
		message.includes('service error') ||
		/\b(?:ENOTFOUND|EAI_AGAIN|ECONNRESET|ECONNREFUSED|ETIMEDOUT|UND_ERR_)\b/i.test(message)
	) {
		return {
			code: 'AI_PROVIDER_UNAVAILABLE',
			message:
				'The selected AI provider is temporarily unavailable. Check your connection, then retry or choose another provider.',
			detail
		};
	}
	if (message.includes('embedding') || message.includes('Embedding')) {
		return {
			code: 'EMBEDDING_ERROR',
			message: 'Failed to generate embedding for vector search. Please try again.',
			detail
		};
	}
	return { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred', detail };
}

/** HTTP status for a turn that failed before anything was streamed. */
export function httpStatusForChatTurnError(code: string): number {
	switch (code) {
		case 'PROVIDER_AUTH_ERROR':
			return 401;
		case 'PROVIDER_BILLING_ERROR':
			return 402;
		case 'CAPABILITY_DISABLED':
		case 'CAPABILITY_REQUEST_INVALID':
			return 403;
		case 'CONVERSATION_CHANGED':
			return 409;
		case 'CONTEXT_TOO_LARGE':
			return 413;
		case 'AI_PROVIDER_RATE_LIMIT':
			return 429;
		case 'MODEL_UNAVAILABLE':
		case 'LOCAL_MODEL_UNAVAILABLE':
		case 'AI_PROVIDER_UNAVAILABLE':
		case 'DATABASE_UNAVAILABLE':
			return 503;
		case 'AI_PROVIDER_TIMEOUT':
			return 504;
		default:
			return 500;
	}
}
