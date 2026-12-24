import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	ApiRequestError,
	apiJson,
	apiRequest,
	describeError,
	isNetworkError
} from '$lib/api/client';
import { connection } from '../lib/connection.svelte';

const respond = (body: unknown, status: number) =>
	vi
		.spyOn(globalThis, 'fetch')
		.mockResolvedValue(
			new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
		);

describe('API client', () => {
	afterEach(() => vi.restoreAllMocks());

	it('sends JSON and returns the parsed answer', async () => {
		const fetchSpy = respond({ saved: true }, 201);
		await expect(apiJson('/api/mood', { method: 'POST', body: { a: 1 } })).resolves.toEqual({
			saved: true
		});
		expect(fetchSpy).toHaveBeenCalledWith('/api/mood', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: '{"a":1}'
		});
	});

	it('leaves form data to the browser, which sets its own boundary', async () => {
		const fetchSpy = respond({}, 200);
		const body = new FormData();
		await apiRequest('/api/transcribe', { method: 'POST', body });
		expect(fetchSpy).toHaveBeenCalledWith('/api/transcribe', { method: 'POST', body });
	});

	it('turns a refusal into the server’s code and message', async () => {
		respond({ error: { code: 'DUPLICATE_MEMORY', message: 'Already saved.' } }, 409);
		const error = await apiRequest('/api/memories').catch((reason: unknown) => reason);
		expect(error).toBeInstanceOf(ApiRequestError);
		expect(error).toMatchObject({ code: 'DUPLICATE_MEMORY', status: 409 });
		expect(describeError(error, 'fallback')).toBe('Already saved.');
	});

	it('copes with an answer that is not the API’s', async () => {
		respond('<h1>Bad gateway</h1>', 502);
		await expect(apiRequest('/api/mood')).rejects.toMatchObject({ code: 'HTTP_502', status: 502 });
	});

	it('notices when the server is gone and when it is back, also behind a proxy', async () => {
		const back = vi.fn();
		const stop = connection.onReturn(back);
		const ask = async () => {
			await apiRequest('/api/mood').catch(() => {});
			return connection.isLost;
		};
		vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Load failed'));
		expect(await ask()).toBe(true);
		// The server itself refuses, so it is there.
		respond({ error: { code: 'NOT_FOUND', message: 'Gone.' } }, 404);
		expect(await ask()).toBe(false);
		expect(back).toHaveBeenCalledTimes(1);
		respond('<h1>Bad gateway</h1>', 502);
		expect(await ask()).toBe(true);
		respond([], 200);
		expect(await ask()).toBe(false);
		expect(back).toHaveBeenCalledTimes(2);
		stop();
	});

	it('tells an unreachable server apart, and a cancelled request from both', async () => {
		const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Load failed'));
		const offline = await apiRequest('/api/mood').catch((reason: unknown) => reason);
		expect(isNetworkError(offline)).toBe(true);
		expect(describeError(offline, 'Not saved.')).toBe('Not saved.');

		fetchSpy.mockRejectedValue(new DOMException('Aborted', 'AbortError'));
		await expect(apiRequest('/api/mood')).rejects.toMatchObject({ name: 'AbortError' });
	});
});
