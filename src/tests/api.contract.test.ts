import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RouteHandler } from '../lib/server/http/route';
import { resetRateLimits } from '../lib/server/rateLimiter';
import { apiEvent } from './helpers/api-event';

const SECRET_DETAIL = 'my private diary entry';

// Every query fails the way a real one does: with a message that quotes the user's words.
const failure = vi.hoisted(() => ({ code: 'ECONNREFUSED' }));
vi.mock('$lib/server/db/client', async () => {
	const { DrizzleQueryError } = await import('drizzle-orm');
	const fail = () => {
		throw new DrizzleQueryError(
			'select 1',
			[SECRET_DETAIL],
			Object.assign(new Error('connect ECONNREFUSED 10.1.2.3:5432'), { code: failure.code })
		);
	};
	return {
		db: new Proxy({}, { get: () => fail }),
		databaseKind: 'postgres',
		closeDatabase: async () => {},
		withinReach: (question: unknown) => question,
		isDiskFull: () => false
	};
});

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
/** Monitoring endpoints with their own small contract (ADR 0007). */
const HEALTH = /\/api\/health\//;

const modules = import.meta.glob<Record<string, unknown>>('../routes/api/**/+server.ts', {
	eager: true
});
const routes = Object.entries(modules)
	.filter(([file]) => !HEALTH.test(file))
	.flatMap(([file, module]) =>
		METHODS.filter((method) => method in module).map((method) => ({
			method,
			path: file.replace('../routes', '').replace('/+server.ts', ''),
			handler: module[method] as RouteHandler
		}))
	);

async function expectApiError(response: Response) {
	const text = await response.text();
	const body = JSON.parse(text) as { error: { code: string; message: string } };
	expect(Object.keys(body)).toEqual(['error']);
	expect(Object.keys(body.error).sort()).toEqual(['code', 'message']);
	expect(body.error.code).toMatch(/^[A-Z][A-Z_]+$/);
	expect(body.error.message.length).toBeGreaterThan(0);
	expect(text).not.toContain(SECRET_DETAIL);
	expect(text).not.toContain('10.1.2.3');
	return body.error;
}

/** One valid value for everything a path may ask for, and for the queries that are not optional. */
const PARAMS: Record<string, string> = {
	id: '00000000-0000-4000-8000-000000000001',
	day: '2026-10-02'
};
const QUERIES: Record<string, string> = { '/api/journal/calendar': '?month=2026-10' };

const event = (route: (typeof routes)[number], body?: unknown, query?: string) =>
	apiEvent(
		route.method,
		route.path.replace(/\[(\w+)\]/g, (_, name: string) => PARAMS[name]) +
			(query ?? QUERIES[route.path] ?? ''),
		route.method === 'GET' ? undefined : body,
		{ params: PARAMS }
	);

describe('API contract', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		resetRateLimits();
	});

	it('covers the whole API', () => {
		expect(routes.length).toBeGreaterThanOrEqual(25);
	});

	describe.each(routes)('$method $path', (route) => {
		it('is built from the shared route helper', () => {
			expect(route.handler.policy?.operation).toMatch(/^[a-z]+\.[a-z_]+$/);
		});

		if (MUTATING.has(route.method))
			it('is rate limited', async () => {
				expect(route.handler.policy.rateLimit).toBeDefined();
				vi.spyOn(console, 'error').mockImplementation(() => {});
				vi.spyOn(console, 'warn').mockImplementation(() => {});
				let last = new Response();
				for (let attempt = 0; attempt < 125 && last.status !== 429; attempt++) {
					last = await route.handler(event(route, '{'));
				}
				expect(last.status).toBe(429);
				expect(Number(last.headers.get('Retry-After'))).toBeGreaterThan(0);
				expect((await expectApiError(last)).code).toBe('TOO_MANY_REQUESTS');
			});

		if (route.handler.policy?.validatesBody)
			it('rejects bodies it cannot use', async () => {
				const malformed = await route.handler(event(route, '{"broken'));
				expect(malformed.status).toBe(400);
				expect((await expectApiError(malformed)).code).toBe('MALFORMED_JSON');

				const wrongShape = await route.handler(event(route, '[1, 2, 3]'));
				expect(wrongShape.status).toBe(400);
				expect((await expectApiError(wrongShape)).code).toBe('VALIDATION_ERROR');

				const tooLarge = await route.handler(
					event(route, JSON.stringify('x'.repeat(route.handler.policy.maxBodyBytes)))
				);
				expect(tooLarge.status).toBe(413);
				expect((await expectApiError(tooLarge)).code).toBe('PAYLOAD_TOO_LARGE');
			});

		if (route.handler.policy?.needsUser && !route.handler.policy.validatesBody)
			it.each([
				['ECONNREFUSED', 503, 'DATABASE_UNAVAILABLE'],
				['42P01', 500, undefined]
			])('explains a database failure (%s) without leaking it', async (code, status, expected) => {
				failure.code = code;
				const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
				const response = await route.handler(event(route));
				expect(response.status).toBe(status);
				const error = await expectApiError(response);
				if (expected) expect(error.code).toBe(expected);
				expect(JSON.stringify(logged.mock.calls)).not.toContain(SECRET_DETAIL);
			});
	});

	it('accepts more than an attachment only where a backup is restored', () => {
		const generous = routes.filter(({ handler }) => handler.policy.maxBodyBytes > 13_000_000);
		expect(generous.map(({ path }) => path)).toEqual(['/api/import']);
	});

	it.each([
		['/api/conversations', '?conversationId=not-a-uuid'],
		['/api/conversations', '?conversationId=00000000-0000-4000-8000-000000000001&limit=100000'],
		['/api/export', '?format=csv'],
		['/api/journal/calendar', ''],
		['/api/journal/calendar', '?month=0001-01'],
		['/api/journal/calendar', '?month=9999-12'],
		['/api/journal/calendar', '?month=2026-13'],
		['/api/journal/calendar', `?month=2026-10&timeZone=${'x'.repeat(65)}`]
	])('rejects the query of GET %s%s', async (path, query) => {
		const route = routes.find(
			(candidate) => candidate.method === 'GET' && candidate.path === path
		)!;
		const response = await route.handler(event(route, undefined, query));
		expect(response.status).toBe(400);
		expect((await expectApiError(response)).code).toBe('VALIDATION_ERROR');
	});

	it('rejects a path parameter that is not what it should be', async () => {
		for (const route of routes.filter(({ path }) => path.includes('['))) {
			const body = route.method === 'GET' ? undefined : { title: 'x' };
			const response = await route.handler(
				apiEvent(route.method, route.path, body, {
					params: { id: "1' or 1=1", day: '2026-02-30' }
				})
			);
			expect(response.status).toBe(400);
			expect((await expectApiError(response)).code).toBe('VALIDATION_ERROR');
		}
	});
});
