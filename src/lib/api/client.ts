import { connection } from '$lib/connection.svelte';
import { t } from '$lib/i18n';
/**
 * The one way the browser talks to the API. A refused request becomes an `ApiRequestError` with the
 * server's stable code and its message; a request that never arrived has the code `NETWORK_ERROR`.
 */
export class ApiRequestError extends Error {
	constructor(
		readonly code: string,
		message: string,
		/** HTTP status; 0 when no response arrived. */
		readonly status: number
	) {
		super(message);
		this.name = 'ApiRequestError';
	}
}

export const NETWORK_ERROR = 'NETWORK_ERROR';

export function isNetworkError(error: unknown): boolean {
	return error instanceof ApiRequestError && error.code === NETWORK_ERROR;
}

export function isAbortError(error: unknown): boolean {
	return error instanceof Error && error.name === 'AbortError';
}

/**
 * The session ended while a page was open. Its content belongs to somebody who is no longer signed in,
 * so the whole page goes, not just this request.
 */
function goToSignIn() {
	if (typeof window === 'undefined' || window.location.pathname === '/login') return;
	const { pathname, search } = window.location;
	window.location.assign(`/login?${new URLSearchParams({ next: pathname + search })}`);
}

async function errorFrom(response: Response): Promise<ApiRequestError> {
	let code = `HTTP_${response.status}`;
	let message = t.errors.requestFailed(response.status);
	try {
		const { error } = (await response.json()) as { error?: { code?: string; message?: string } };
		connection.found();
		if (error?.code) code = error.code;
		if (error?.message) message = error.message;
	} catch {
		// Not the API's own error, such as the page of a proxy: the status has to do.
		if ([502, 503, 504].includes(response.status)) connection.lost();
	}
	if (code === 'SIGN_IN_REQUIRED') goToSignIn();
	return new ApiRequestError(code, message, response.status);
}

export interface ApiRequestOptions {
	method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
	/** Sent as JSON, unless it is form data. */
	body?: unknown;
	signal?: AbortSignal;
}

/** Resolves with a successful response and throws for every other outcome. */
export async function apiRequest(path: string, options?: ApiRequestOptions): Promise<Response> {
	let response: Response;
	try {
		if (!options) {
			response = await fetch(path);
		} else {
			const { method = 'GET', body, signal } = options;
			const isForm = body instanceof FormData;
			response = await fetch(path, {
				method,
				...(body === undefined
					? {}
					: isForm
						? { body }
						: { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
				...(signal ? { signal } : {})
			});
		}
	} catch (error) {
		if (isAbortError(error)) throw error;
		connection.lost();
		throw new ApiRequestError(NETWORK_ERROR, t.errors.noServer, 0);
	}
	if (!response.ok) throw await errorFrom(response);
	connection.found();
	return response;
}

export async function apiJson<T>(path: string, options?: ApiRequestOptions): Promise<T> {
	const response = await apiRequest(path, options);
	return (await response.json()) as T;
}

/**
 * For changes whose answer does not matter. It still reads the answer: an unread body keeps its
 * connection busy, and a browser opens only a handful per host.
 */
export async function apiSend(path: string, options: ApiRequestOptions): Promise<void> {
	const response = await apiRequest(path, options);
	await response.arrayBuffer?.();
}

/**
 * What to tell the user: the server's reason when it gave one, otherwise the caller's description of
 * what did not happen.
 */
export function describeError(error: unknown, fallback: string): string {
	if (isNetworkError(error)) return fallback;
	return error instanceof Error && error.message ? error.message : fallback;
}
