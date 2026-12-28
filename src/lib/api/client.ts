import { hasUnsaved } from '$lib/auth/leaving';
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
	if (code === 'SIGN_IN_REQUIRED') {
		// What is being saved is nowhere else yet, and would go with the page.
		if (hasUnsaved()) message = t.errors.signInToSave;
		else goToSignIn();
	}
	return new ApiRequestError(code, message, response.status);
}

const noAnswer = () => new ApiRequestError(NETWORK_ERROR, t.errors.noServer, 0);

/** How long something may take before the server is asked whether it is still there, and how long that may take. */
const PATIENCE_MS = 8_000;
const SIGN_OF_LIFE_MS = 6_000;

/**
 * Some things take their time, so no request has a limit of its own. But a laptop that fell asleep takes a connection and
 * says nothing more, for ever. While something is waited for, the server is asked for a sign of life; without one, twice in
 * a row, `onSilence` ends the waiting. Returns how to stop asking.
 */
export function watchServer(onSilence: (reason: ApiRequestError) => void): () => void {
	let isOver = false;
	let timer = setTimeout(ask, PATIENCE_MS);
	async function ask() {
		for (let attempt = 0; attempt < 2; attempt++) {
			const isAlive = await fetch('/api/health/live', {
				signal: AbortSignal.timeout(SIGN_OF_LIFE_MS)
			}).then(
				() => true,
				() => false
			);
			if (isOver) return;
			if (isAlive) {
				timer = setTimeout(ask, PATIENCE_MS);
				return;
			}
		}
		connection.lost();
		onSilence(noAnswer());
	}
	return () => {
		isOver = true;
		clearTimeout(timer);
	};
}

export interface ApiRequestOptions {
	method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
	/** Sent as JSON, unless it is form data. */
	body?: unknown;
	signal?: AbortSignal;
}

/** Resolves with a successful response and throws for every other outcome. */
export async function apiRequest(path: string, options?: ApiRequestOptions): Promise<Response> {
	return request(path, options, async (response) => response);
}

export async function apiJson<T>(path: string, options?: ApiRequestOptions): Promise<T> {
	return request(path, options, async (response) => (await response.json()) as T);
}

/**
 * For changes whose answer does not matter. It still reads the answer: an unread body keeps its
 * connection busy, and a browser opens only a handful per host.
 */
export async function apiSend(path: string, options: ApiRequestOptions): Promise<void> {
	await request(path, options, async (response) => void (await response.arrayBuffer?.()));
}

/** Deletes something. What is gone already, because another device was faster, is as good as deleted. */
export async function apiDelete(path: string, body?: ApiRequestOptions['body']): Promise<void> {
	try {
		await apiSend(path, { method: 'DELETE', body });
	} catch (error) {
		if (!(error instanceof ApiRequestError) || error.status !== 404) throw error;
	}
}

async function request<T>(
	path: string,
	{ method = 'GET', body, signal }: ApiRequestOptions = {},
	read: (response: Response) => Promise<T>
): Promise<T> {
	const ending = new AbortController();
	const end = () => ending.abort(signal?.reason);
	if (signal?.aborted) end();
	// It stays, because an answer may still be read bit by bit after this.
	signal?.addEventListener('abort', end, { once: true });
	const stopWatching = watchServer((reason) => ending.abort(reason));
	try {
		const response = await fetch(path, {
			method,
			...(body === undefined
				? {}
				: body instanceof FormData
					? { body }
					: { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
			signal: ending.signal
		}).catch(unlessItArrived);
		if (!response.ok) throw await errorFrom(response);
		connection.found();
		return await read(response).catch(unlessItArrived);
	} finally {
		stopWatching();
	}
}

/** What the browser says about a broken connection is meant for nobody, and is in English only. */
export function unlessItArrived(error: unknown): never {
	// `fetch` and everything that reads an answer throw one of these when the connection is gone.
	const isBroken = error instanceof TypeError || isNetworkError(error);
	if (!isBroken) throw error;
	connection.lost();
	throw noAnswer();
}

/**
 * What to tell the user: the server's reason when it gave one, otherwise the caller's description of
 * what did not happen.
 */
export function describeError(error: unknown, fallback: string): string {
	if (isNetworkError(error)) return fallback;
	return error instanceof Error && error.message ? error.message : fallback;
}
