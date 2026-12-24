import type { RequestEvent } from '@sveltejs/kit';

type EventOptions = {
	params?: Record<string, string>;
	headers?: Record<string, string>;
	address?: string;
	locals?: Record<string, unknown>;
};

/** The parts of a SvelteKit request event an API route uses. A string body is sent as it is. */
export function apiEvent(
	method: string,
	path: string,
	body?: unknown,
	{ params = {}, headers = {}, address = '127.0.0.1', locals = {} }: EventOptions = {}
	// Each route types its own params and route ID; one helper cannot name them all.
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
): RequestEvent<any, any> {
	const request = new Request(new URL(path, 'http://localhost'), {
		method,
		headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
		body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
	});
	return {
		request,
		params,
		locals,
		url: new URL(request.url),
		route: { id: new URL(request.url).pathname },
		getClientAddress: () => address
	} as unknown as RequestEvent;
}
