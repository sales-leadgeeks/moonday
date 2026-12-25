import { spawn } from 'node:child_process';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

/**
 * In a process of its own, under Bun, because that is what follows `HTTP_PROXY`, and it reads the environment once, when
 * it starts. A proxy would see everything somebody writes.
 */
describe('a proxy in the environment', () => {
	const seen: string[] = [];
	const listen = async (answer: string, note?: (url: string) => void) => {
		const server = createServer((request, response) => {
			note?.(String(request.url));
			response.end(answer);
		});
		await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
		return server;
	};
	const portOf = (server: Server) => (server.address() as AddressInfo).port;
	let proxy: Server;
	let local: Server;
	beforeAll(async () => {
		proxy = await listen('from the proxy', (url) => seen.push(url));
		local = await listen('from here');
	});
	beforeEach(() => void (seen.length = 0));
	afterAll(() => {
		proxy.close();
		local.close();
	});

	const ask = (environment: Record<string, string>, options = '{}') =>
		new Promise<string>((resolve) => {
			const script = `
				await import('./src/cli/env-shim');
				const { outboundFetch } = await import('./src/lib/server/net/outbound');
				const words = { method: 'POST', body: 'something private' };
				const said = await outboundFetch('http://127.0.0.1:${portOf(local)}/', words, ${options})
					.then((response) => response.text(), (error) => 'refused: ' + error.name);
				console.log(said);
			`;
			const child = spawn('bun', ['-e', script], {
				env: {
					PATH: process.env.PATH,
					HOME: process.env.HOME,
					DATABASE_URL: 'pglite:memory',
					ENCRYPTION_KEY: 'abcdefghijklmnopqrstuvwxyz123456',
					HTTP_PROXY: `http://127.0.0.1:${portOf(proxy)}`,
					http_proxy: `http://127.0.0.1:${portOf(proxy)}`,
					...environment
				},
				stdio: ['ignore', 'pipe', 'inherit']
			});
			let out = '';
			child.stdout.on('data', (chunk) => (out += chunk));
			child.once('exit', () => resolve(out.trim().split('\n').at(-1) ?? ''));
		});

	it('never sees what is meant for this machine: that is refused, unless it is told to keep out', async () => {
		const NO_PROXY = '127.0.0.1';
		for (const [environment, options] of [
			[{}, '{}'],
			[{ MOONDAY_LOCAL_ONLY: 'true' }, '{}'],
			[{}, '{ mustBeLocal: true }']
		] as const) {
			expect(await ask(environment, options)).toBe('refused: LocalOnlyError');
			expect(await ask({ ...environment, NO_PROXY, no_proxy: NO_PROXY }, options)).toBe(
				'from here'
			);
		}
		// Set both ways, Bun goes by the small letters. Being told to add it to the other would let everything out.
		for (const [exceptions, answer] of [
			[{ NO_PROXY, no_proxy: '.corp.test' }, 'refused: LocalOnlyError'],
			[{ NO_PROXY, no_proxy: '' }, 'refused: LocalOnlyError'],
			[{ NO_PROXY: '.corp.test', no_proxy: NO_PROXY }, 'from here'],
			[{ NO_PROXY }, 'from here']
		] as const) {
			expect(
				await ask({ MOONDAY_LOCAL_ONLY: 'true', ...exceptions }),
				JSON.stringify(exceptions)
			).toBe(answer);
		}
		expect(seen).toEqual([]);
	}, 120_000);

	it('is not told to keep out by the program itself, which would only silence the refusal', async () => {
		const { readFileSync } = await import('node:fs');
		expect(readFileSync('server.mjs', 'utf8')).not.toMatch(/NO_PROXY/i);
	});
});
