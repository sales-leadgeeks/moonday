import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RequestEvent } from '@sveltejs/kit';

const environment = vi.hoisted(() => ({ ORIGIN: '' }));
vi.mock('$lib/server/config/runtime', () => ({
	getRuntimeEnvironment: () => environment,
	getRuntimeVariable: (name: string) => environment[name as 'ORIGIN']
}));

import { handle } from '../hooks.server';

type Options = { method?: string; headers?: Record<string, string>; address?: string };

async function request(
	path: string,
	{ method = 'GET', headers = {}, address = '127.0.0.1' }: Options = {}
) {
	const url = new URL(path, 'http://localhost:5180');
	const resolve = vi.fn(async () => new Response('ok'));
	const event = {
		url,
		request: new Request(url, { method, headers: { Host: 'localhost:5180', ...headers } }),
		// SvelteKit matches the decoded path.
		route: { id: decodeURI(url.pathname) },
		isDataRequest: url.pathname.endsWith('/__data.json'),
		isSubRequest: false,
		getClientAddress: () => address
	} as unknown as RequestEvent;
	try {
		const response = await handle({ event, resolve });
		return { status: response.status, headers: response.headers, response, resolve };
	} catch (error) {
		return { status: (error as { status: number }).status, resolve };
	}
}

describe('server hook', () => {
	afterEach(() => {
		environment.ORIGIN = '';
	});

	it('lets our own pages and API requests through with security headers', async () => {
		const page = await request('/journal');
		expect(page.status).toBe(200);
		expect(Object.fromEntries(page.headers!)).toMatchObject({
			'x-content-type-options': 'nosniff',
			'x-frame-options': 'DENY',
			'referrer-policy': 'no-referrer',
			'cache-control': 'no-store',
			'permissions-policy': expect.stringContaining('microphone=(self)')
		});
		expect(page.headers!.has('strict-transport-security')).toBe(false);

		const change = await request('/api/mood', {
			method: 'POST',
			headers: { Origin: 'http://localhost:5180', 'Sec-Fetch-Site': 'same-origin' }
		});
		expect(change.status).toBe(200);
	});

	it('asks browsers to stay on https only when that is the public origin', async () => {
		environment.ORIGIN = 'https://moon.example';
		const { headers } = await request('/');
		expect(headers!.get('strict-transport-security')).toContain('max-age=');
	});

	it.each([
		['another machine', '/api/mood', { address: '192.168.1.20' }],
		['a rebound host name', '/api/mood', { headers: { Host: 'evil.example' } }],
		[
			'another site reading through an escaped path',
			'/%61pi/memories',
			{ headers: { 'Sec-Fetch-Site': 'cross-site' } }
		],
		['another site reading', '/api/export', { headers: { 'Sec-Fetch-Site': 'cross-site' } }],
		[
			'another site writing',
			'/api/memories',
			{ method: 'DELETE', headers: { Origin: 'https://evil.example' } }
		]
	])('answers %s with the API error shape and runs nothing', async (_, path, options) => {
		const { status, response, resolve } = await request(path, options);
		expect(status).toBe(403);
		expect(await response!.json()).toEqual({
			error: { code: expect.any(String), message: expect.any(String) }
		});
		expect(resolve).not.toHaveBeenCalled();
	});

	it('refuses a form that another site submits to a page', async () => {
		const { status, resolve } = await request('/settings', {
			method: 'POST',
			headers: { Origin: 'https://evil.example' }
		});
		expect(status).toBe(403);
		expect(resolve).not.toHaveBeenCalled();
	});

	it('refuses to give another site the data behind a page', async () => {
		const { status, resolve } = await request('/settings/__data.json', {
			headers: { 'Sec-Fetch-Site': 'cross-site' }
		});
		expect(status).toBe(403);
		expect(resolve).not.toHaveBeenCalled();
	});

	it('allows links from anywhere to a page', async () => {
		expect((await request('/chat', { headers: { 'Sec-Fetch-Site': 'cross-site' } })).status).toBe(
			200
		);
	});
});
