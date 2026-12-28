import { say } from '$lib/server/messages';
import { isAIProviderError, type AIProviderError } from '../ai/errors';
import { classifyDatabaseError } from '../db/errors';
import { safeErrorMessage } from '../security/redaction';

export type ChatTurnError = { code: string; message: string; detail?: string };

interface ErrorLike {
	message?: string;
	status?: number;
	code?: string;
}

const TOO_LARGE =
	/request too large|context[ _]length|maximum context|context window|too many tokens|reduce (?:your|the length of the) message|prompt is too long/i;

/** By what kind of failure it was. Not every one has a status: time ran out here, or a stream broke off. */
function classifyProviderError({
	category,
	status,
	detail = ''
}: AIProviderError): Omit<ChatTurnError, 'detail'> {
	if (status === 413 || (category === 'invalid_request' && TOO_LARGE.test(detail))) {
		return { code: 'CONTEXT_TOO_LARGE', message: say.refusals.tooLargeForModel };
	}
	switch (category) {
		case 'not_configured':
		case 'authentication':
			return { code: 'PROVIDER_AUTH_ERROR', message: say.refusals.providerAuth };
		case 'billing':
			return { code: 'PROVIDER_BILLING_ERROR', message: say.refusals.providerBilling };
		case 'model_unavailable':
			return { code: 'MODEL_UNAVAILABLE', message: say.refusals.modelNotFound };
		case 'rate_limit':
			return { code: 'AI_PROVIDER_RATE_LIMIT', message: say.refusals.providerRateLimit };
		case 'timeout':
			return { code: 'AI_PROVIDER_TIMEOUT', message: say.refusals.providerTimeout };
		case 'invalid_request':
			return { code: 'AI_PROVIDER_REJECTED', message: say.refusals.providerRejected };
		case 'provider_unavailable':
		case 'unknown':
			return { code: 'AI_PROVIDER_UNAVAILABLE', message: say.refusals.providerUnavailable };
	}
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
					? say.refusals.databaseUnreachable
					: say.refusals.databaseFailed,
			detail: 'The database query failed.'
		};
	}
	if (e?.code === 'ENCRYPTION_KEY_INVALID') {
		return {
			code: e.code,
			message: say.refusals.wrongKey
		};
	}
	if (e?.code === 'CONVERSATION_CHANGED') {
		return {
			code: e.code,
			message: say.refusals.conversationChanged
		};
	}
	// A refusal of our own (`http/errors.ts`, which builds on this file) is worded for whoever reads it.
	if (error instanceof Error && error.name === 'ApiError' && e.code)
		return { code: e.code, message };
	const detail = safeErrorMessage(error);
	if (isAIProviderError(error) && error.advice) {
		return { code: 'LOCAL_MODEL_UNAVAILABLE', message: error.advice, detail };
	}
	if (e?.code === 'INVALID_DEFAULT_PROVIDER' || e?.code === 'INVALID_MODEL') {
		return {
			code: 'CONFIGURATION_ERROR',
			message: say.refusals.configurationInvalid(safeErrorMessage(message)),
			detail
		};
	}
	if (e?.code === 'CAPABILITY_DISABLED' || e?.code === 'CAPABILITY_REQUEST_INVALID') {
		return {
			code: e.code,
			message: say.refusals.notAuthorized,
			detail
		};
	}
	if (isAIProviderError(error)) return { ...classifyProviderError(error), detail };
	// Prefer provider status codes over free-form response text. A provider can
	// mention an unavailable model in an auth or billing response, but the status
	// is the more reliable classification signal.
	if (e?.status === 401 || e?.status === 403) {
		return {
			code: 'PROVIDER_AUTH_ERROR',
			message: say.refusals.providerAuth,
			detail
		};
	}
	if (e?.status === 402) {
		return {
			code: 'PROVIDER_BILLING_ERROR',
			message: say.refusals.providerBilling,
			detail
		};
	}
	if (e?.status === 404) {
		return {
			code: 'MODEL_UNAVAILABLE',
			message: say.refusals.modelNotFound,
			detail
		};
	}
	if (e?.status === 429) {
		return {
			code: 'AI_PROVIDER_RATE_LIMIT',
			message: say.refusals.providerRateLimit,
			detail
		};
	}
	if (e?.status === 504) {
		return {
			code: 'AI_PROVIDER_TIMEOUT',
			message: say.refusals.providerTimeout,
			detail
		};
	}
	if (e?.status !== undefined && e.status >= 500) {
		return {
			code: 'AI_PROVIDER_UNAVAILABLE',
			message: say.refusals.providerUnavailable,
			detail
		};
	}
	if (TOO_LARGE.test(message)) {
		return {
			code: 'CONTEXT_TOO_LARGE',
			message: say.refusals.tooLargeForModel,
			detail
		};
	}
	if (message.includes('timeout') || message.includes('Timeout')) {
		return {
			code: 'AI_PROVIDER_TIMEOUT',
			message: say.refusals.providerTimeout,
			detail
		};
	}
	if (message.includes('rate limit') || message.includes('Rate Limit')) {
		return {
			code: 'AI_PROVIDER_RATE_LIMIT',
			message: say.refusals.providerRateLimit,
			detail
		};
	}
	if (message.includes('Payment Required') || message.includes('Insufficient Balance')) {
		return {
			code: 'PROVIDER_BILLING_ERROR',
			message: say.refusals.providerBilling,
			detail
		};
	}
	if (message.includes('API_KEY')) {
		return {
			code: 'PROVIDER_AUTH_ERROR',
			message: say.refusals.providerAuth,
			detail
		};
	}
	if (/does not exist|not have access|model_not_found|no such model|invalid model/i.test(message)) {
		return {
			code: 'MODEL_UNAVAILABLE',
			message: say.refusals.modelUnavailable,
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
			message: say.refusals.providerUnavailable,
			detail
		};
	}
	if (message.includes('embedding') || message.includes('Embedding')) {
		return {
			code: 'EMBEDDING_ERROR',
			message: say.refusals.embeddingFailed,
			detail
		};
	}
	return { code: 'INTERNAL_SERVER_ERROR', message: say.refusals.unexpected, detail };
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
		case 'AI_PROVIDER_REJECTED':
			return 502;
		case 'AI_PROVIDER_TIMEOUT':
			return 504;
		default:
			return 500;
	}
}
