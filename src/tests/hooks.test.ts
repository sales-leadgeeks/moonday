import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RequestEvent } from '@sveltejs/kit';

const environment = vi.hoisted(() => ({ ORIGIN: '', MOONDAY_REQUIRE_LOGIN: '' }));
const sessions = vi.hoisted(() => ({ resolveSession: vi.fn() }));
vi.mock('$lib/server/auth/sessions', () => sessions);
vi.mock('$lib/server/config/runtime', () => ({
	getRuntimeEnvironment: () => environment,
	getRuntimeVariable: (name: string) => environment[name as 'ORIGIN'],
	overruledByEnvFile: () => [],
	decidedByShell: () => []
}));

import { handle, handleError } from '../hooks.server';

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
		route: { id: decodeURI(url.pathname).replace(/\/__data\.json$/, '') },
		locals: {},
		isDataRequest: url.pathname.endsWith('/__data.json'),
		isSubRequest: false,
		getClientAddress: () => address,
		cookies: { get: () => undefined }
	} as unknown as RequestEvent;
	try {
		const response = await handle({ event, resolve });
		return { status: response.status, headers: response.headers, response, resolve };
	} catch (error) {
		const { status, location } = error as { status: number; location?: string };
		return { status, location, resolve };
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

describe('an error nobody expected', () => {
	it('is noted without what the query was asked for', () => {
		const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
		const failure = Object.assign(new Error('Failed query: select … params: a-private-word'), {
			name: 'DrizzleQueryError'
		});
		const shown = handleError({
			error: failure,
			event: { route: { id: '/(app)/settings' } } as unknown as RequestEvent,
			status: 500,
			message: 'Internal Error'
		});
		expect(shown).toEqual({ message: 'Internal Error' });
		const structured = logged.mock.calls.filter(([line]) => typeof line === 'string');
		expect(structured).toHaveLength(1);
		expect(structured[0][0]).toContain('DrizzleQueryError');
		expect(structured[0][0]).not.toContain('a-private-word');
		logged.mockRestore();
	});
});

describe('when people have to sign in', () => {
	/** Every page and endpoint there is, so a new one cannot be left open by accident. */
	const files = Object.keys(
		import.meta.glob(['../routes/**/+page.svelte', '../routes/**/+server.ts'])
	);
	const routes = files.map((file) => ({
		isApi: file.includes('/api/'),
		path:
			file
				.replace('../routes', '')
				.replace(/\/\([^)]+\)/g, '')
				.replace(/\/\+(page\.svelte|server\.ts)$/, '')
				.replace('[id]', '00000000-0000-4000-8000-000000000001') || '/'
	}));
	const PUBLIC = ['/api/health/live', '/api/health/ready', '/api/session', '/login'];
	const session = { user: { id: 'u1' }, username: 'mira', role: 'owner' };

	beforeEach(() => {
		environment.MOONDAY_REQUIRE_LOGIN = 'true';
		sessions.resolveSession.mockReset().mockResolvedValue(null);
	});
	afterEach(() => {
		environment.MOONDAY_REQUIRE_LOGIN = '';
	});

	it('knows every route', () => {
		expect(routes.length).toBeGreaterThan(30);
		for (const path of PUBLIC) expect(routes.map((route) => route.path)).toContain(path);
	});

	it.each(routes)('answers $path only to people who are signed in', async ({ path, isApi }) => {
		const stranger = await request(path);
		if (PUBLIC.includes(path)) {
			expect(stranger.status).toBe(200);
			return;
		}
		expect(stranger.resolve).not.toHaveBeenCalled();
		if (isApi) {
			expect(stranger.status).toBe(401);
			expect((await stranger.response!.json()).error.code).toBe('SIGN_IN_REQUIRED');
		} else {
			expect(stranger.status).toBe(303);
			expect(stranger.location).toBe(`/login?${new URLSearchParams({ next: path })}`);
		}
		sessions.resolveSession.mockResolvedValue(session);
		expect((await request(path)).status).toBe(200);
	});

	it('opens nothing but the sign-in page until somebody has chosen their own password', async () => {
		sessions.resolveSession.mockResolvedValue({ ...session, mustChangePassword: true });
		for (const { path, isApi } of routes) {
			const { status, response } = await request(path);
			if (PUBLIC.includes(path) || path === '/api/account/password')
				expect([path, status]).toEqual([path, 200]);
			else expect([path, status]).toEqual([path, isApi ? 403 : 303]);
			if (status === 403) expect((await response!.json()).error.code).toBe('NEW_PASSWORD_REQUIRED');
		}
	});

	it('protects the data behind a page and an address nobody made', async () => {
		expect((await request('/settings/__data.json')).status).toBe(303);
		expect((await request('/no-such-page')).status).toBe(303);
	});

	it('still refuses other machines, hosts and sites, session or not', async () => {
		sessions.resolveSession.mockResolvedValue(session);
		expect((await request('/chat', { address: '192.168.1.20' })).status).toBe(403);
		expect((await request('/chat', { headers: { Host: 'evil.example' } })).status).toBe(403);
		expect(
			(await request('/api/memories', { headers: { 'Sec-Fetch-Site': 'cross-site' } })).status
		).toBe(403);
	});

	it('does not let anyone in when sessions cannot be checked', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		sessions.resolveSession.mockRejectedValue(new Error('connect ECONNREFUSED'));
		expect((await request('/api/memories')).status).toBe(500);
		expect((await request('/chat')).status).toBe(503);
		expect((await request('/api/health/ready')).status).toBe(200);
	});

	it('does not look at cookies when nobody has to sign in', async () => {
		environment.MOONDAY_REQUIRE_LOGIN = 'false';
		expect((await request('/chat')).status).toBe(200);
		expect(sessions.resolveSession).not.toHaveBeenCalled();
	});
});
