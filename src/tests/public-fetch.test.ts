import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import http, { type IncomingMessage, type ServerResponse } from 'node:http';
import https from 'node:https';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { extractPageText } from '../lib/server/net/page-text';
import { isPublicAddress } from '../lib/server/net/public-address';
import {
	fetchPublicPage,
	parsePublicUrl,
	type PublicFetchOptions
} from '../lib/server/net/public-fetch';

describe('public address check', () => {
	it.each(['8.8.8.8', '1.1.1.1', '172.15.0.1', '172.32.0.1', '100.63.0.1', '2606:4700::1111'])(
		'allows %s',
		(address) => expect(isPublicAddress(address)).toBe(true)
	);

	it.each([
		'0.0.0.0',
		'10.0.0.1',
		'100.64.0.1', // Tailscale
		'127.0.0.1',
		'127.255.255.254',
		'169.254.169.254', // cloud metadata
		'172.16.0.1',
		'172.31.255.255',
		'192.168.1.1',
		'198.18.0.1',
		'224.0.0.1',
		'255.255.255.255',
		'::',
		'::1',
		'::ffff:127.0.0.1',
		'::ffff:7f00:1',
		'64:ff9b::7f00:1', // NAT64
		'fc00::1',
		'fd7a:115c:a1e0::1', // Tailscale
		'fe80::1',
		'fe80::1%eth0',
		'ff02::1',
		'2001:db8::1',
		'2001::1', // Teredo
		'2002:7f00:1::1', // 6to4 around 127.0.0.1
		'not-an-address',
		'1.2.3',
		'1:2:3'
	])('refuses %s', (address) => expect(isPublicAddress(address)).toBe(false));
});

describe('link parsing', () => {
	it.each([
		'http://localhost/',
		'http://127.0.0.1/',
		'http://2130706433/', // 127.0.0.1 as one number
		'http://0x7f.1/',
		'http://017700000001/',
		'http://[::1]/',
		'http://[::ffff:127.0.0.1]/',
		'http://169.254.169.254/latest/meta-data/',
		'http://router/',
		'http://printer.local/',
		'http://db.internal/',
		'http://example.com:22/',
		'https://example.com:8443/',
		'http://user:pass@example.com/',
		'https://example.com@127.0.0.1/',
		'file:///etc/passwd',
		'gopher://example.com/',
		'javascript:alert(1)',
		'not a link'
	])('refuses %s', (link) => expect(() => parsePublicUrl(link)).toThrow('could not be read'));

	it('accepts ordinary links', () => {
		expect(parsePublicUrl('https://example.com/a?b=c#d').hostname).toBe('example.com');
		expect(parsePublicUrl('http://8.8.8.8/').hostname).toBe('8.8.8.8');
	});
});

/** A small internet on this machine: `*.public.example` is 127.0.0.1, `*.private.example` is not allowed. */
describe('fetching a page', () => {
	let server: http.Server;
	let port: number;
	const requests: string[] = [];

	const pages: Record<string, (request: IncomingMessage, response: ServerResponse) => void> = {
		'/page': (_, response) => {
			response.setHeader('Content-Type', 'text/html; charset=utf-8');
			response.write('<title>Héllo</title>');
			setTimeout(() => response.end('<p>Two chunks</p>'), 10);
		},
		'/gzip': (_, response) => {
			response.setHeader('Content-Type', 'text/html');
			response.setHeader('Content-Encoding', 'gzip');
			response.end(gzipSync('<p>Unpacked</p>'));
		},
		'/bomb': (_, response) => {
			response.setHeader('Content-Type', 'text/html');
			response.setHeader('Content-Encoding', 'gzip');
			response.end(gzipSync(Buffer.alloc(20_000_000, 97)));
		},
		'/endless': (_, response) => {
			response.setHeader('Content-Type', 'text/html');
			const timer = setInterval(() => response.write('x'.repeat(10_000)), 1);
			response.on('close', () => clearInterval(timer));
		},
		'/silent': () => {},
		'/cut-short': (_, response) => {
			response.setHeader('Content-Type', 'text/html');
			response.setHeader('Content-Length', '1000');
			response.write('<p>Only the start</p>', () => response.destroy());
		},
		'/cut-chunk': (_, response) => {
			response.setHeader('Content-Type', 'text/html');
			response.write('<p>Only the start</p>', () => response.socket!.end());
		},
		'/image': (_, response) => {
			response.setHeader('Content-Type', 'image/png');
			response.end('png');
		},
		'/forbidden': (_, response) => {
			response.statusCode = 403;
			response.end('no');
		},
		'/loop': (_, response) => redirect(response, '/loop'),
		'/hop': (_, response) => redirect(response, `http://other.public.example:${port}/page`),
		'/to-private': (_, response) => redirect(response, `http://nas.private.example:${port}/page`),
		'/to-metadata': (_, response) => redirect(response, `http://169.254.169.254:${port}/`),
		'/to-file': (_, response) => redirect(response, 'file:///etc/passwd')
	};
	function redirect(response: ServerResponse, location: string) {
		response.statusCode = 302;
		response.setHeader('Location', location);
		response.end();
	}

	const internet = (extra: PublicFetchOptions = {}): PublicFetchOptions => ({
		resolve: async (host) => {
			if (host.endsWith('.public.example')) return ['127.0.0.1'];
			if (host.endsWith('.private.example')) return ['192.168.1.5'];
			if (host.endsWith('.mixed.example')) return ['127.0.0.1', '10.0.0.1'];
			throw new Error('ENOTFOUND');
		},
		isAllowedAddress: (address) => address === '127.0.0.1',
		isAllowedPort: (candidate) => candidate === port,
		timeoutMs: 400,
		...extra
	});
	const read = (path: string, extra?: PublicFetchOptions) =>
		fetchPublicPage(`http://www.public.example:${port}${path}`, internet(extra));

	beforeAll(async () => {
		server = http.createServer((request, response) => {
			requests.push(`${request.headers.host}${request.url}`);
			(pages[request.url ?? ''] ?? pages['/forbidden'])(request, response);
		});
		await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
		port = (server.address() as AddressInfo).port;
	});
	afterAll(() => {
		server.closeAllConnections();
		server.close();
	});

	it('lets no name through that leads into the private network, without being told what is private', async () => {
		for (const addresses of [
			['192.168.1.5'],
			['169.254.169.254'],
			['::ffff:127.0.0.1'],
			['100.100.100.100'],
			['93.184.215.14', '10.0.0.1']
		]) {
			await expect(
				fetchPublicPage('http://www.example.com/', { resolve: async () => addresses }),
				addresses.join()
			).rejects.toMatchObject({ reason: 'not_public' });
		}
		expect(requests).toEqual([]);
	});

	it('reads a page, its encoding and its compression', async () => {
		await expect(read('/page')).resolves.toMatchObject({
			text: '<title>Héllo</title><p>Two chunks</p>'
		});
		await expect(read('/gzip')).resolves.toMatchObject({ text: '<p>Unpacked</p>' });
	});

	it('follows a redirect and checks where it leads', async () => {
		await expect(read('/hop')).resolves.toMatchObject({
			url: `http://other.public.example:${port}/page`
		});
	});

	it.each([
		['/to-private', 'not_public'],
		['/to-metadata', 'not_public'],
		['/to-file', 'invalid_url'],
		['/loop', 'too_many_redirects'],
		['/bomb', 'too_large'],
		['/endless', 'too_large'],
		['/silent', 'timeout'],
		['/image', 'unsupported_type'],
		['/forbidden', 'refused']
	])('stops at %s: %s', async (path, reason) => {
		await expect(read(path)).rejects.toMatchObject({ reason });
	});

	it('never connects to a private address a public name resolves to', async () => {
		requests.length = 0;
		for (const host of ['nas.private.example', 'www.mixed.example']) {
			await expect(
				fetchPublicPage(`http://${host}:${port}/page`, internet())
			).rejects.toMatchObject({ reason: 'not_public' });
		}
		expect(requests).toEqual([]);
	});

	it('asks for the address once and uses that answer, so a rebinding name gains nothing', async () => {
		let answers = 0;
		const page = await read('/page', {
			resolve: async () => (answers++ === 0 ? ['127.0.0.1'] : ['10.0.0.1'])
		});
		expect(page.text).toContain('Two chunks');
		expect(answers).toBe(1);
	});

	it('does not present half a page as the whole one', async () => {
		await expect(read('/cut-short')).rejects.toMatchObject({ reason: 'unreachable' });
		await expect(read('/cut-chunk')).rejects.toMatchObject({ reason: 'unreachable' });
	});

	it('counts a slow name lookup against the time limit', async () => {
		const resolve = () => new Promise<string[]>(() => {});
		await expect(read('/page', { resolve, timeoutMs: 50 })).rejects.toMatchObject({
			reason: 'timeout'
		});
	});

	it('does not start for a reader who is already gone', async () => {
		const before = requests.length;
		await expect(
			fetchPublicPage(`http://www.public.example:${port}/page`, internet(), AbortSignal.abort())
		).rejects.toMatchObject({ name: 'AbortError' });
		expect(requests).toHaveLength(before);
	});

	it('stops when the reader goes away', async () => {
		const controller = new AbortController();
		const reading = fetchPublicPage(
			`http://www.public.example:${port}/silent`,
			internet({ timeoutMs: 5_000 }),
			controller.signal
		);
		setTimeout(() => controller.abort(), 20);
		await expect(reading).rejects.toMatchObject({ name: 'AbortError' });
	});

	it('requires a certificate for the name in the link', async () => {
		const folder = mkdtempSync(join(tmpdir(), 'moonday-tls-'));
		try {
			const [key, cert] = [join(folder, 'key.pem'), join(folder, 'cert.pem')];
			execFileSync(
				'openssl',
				`req -x509 -newkey rsa:2048 -nodes -keyout ${key} -out ${cert} -days 1 -subj /CN=a.public.example -addext subjectAltName=DNS:a.public.example`.split(
					' '
				),
				{ stdio: 'ignore' }
			);
			const ca = readFileSync(cert);
			const secure = https.createServer({ key: readFileSync(key), cert: ca }, (_, response) => {
				response.setHeader('Content-Type', 'text/plain');
				response.end('secret');
			});
			await new Promise<void>((resolve) => secure.listen(0, '127.0.0.1', resolve));
			const securePort = (secure.address() as AddressInfo).port;
			const options = { ...internet(), isAllowedPort: () => true };
			const at = (host: string) => `https://${host}.public.example:${securePort}/`;
			try {
				await expect(fetchPublicPage(at('a'), { ...options, ca })).resolves.toMatchObject({
					text: 'secret'
				});
				// Same address right after a good connection, but another name.
				await expect(fetchPublicPage(at('b'), { ...options, ca })).rejects.toMatchObject({
					reason: 'unreachable'
				});
				await expect(
					fetchPublicPage(`https://127.0.0.1:${securePort}/`, { ...options, ca })
				).rejects.toMatchObject({ reason: 'unreachable' });
				await expect(fetchPublicPage(at('a'), options)).rejects.toMatchObject({
					reason: 'unreachable'
				});
			} finally {
				secure.close();
			}
		} finally {
			rmSync(folder, { recursive: true, force: true });
		}
	});
});

describe('page text', () => {
	it('keeps what a reader would see', () => {
		const page = extractPageText(`<!doctype html><html><head>
			<title>Fallback &amp; title</title>
			<meta property="og:title" content="Tea &quot;at&quot; dusk">
			<meta name=description content='A short note'>
			<style>p { color: red }</style><script>alert("<p>no</p>")</script></head>
			<body><nav><ul><li>Menu</li></ul></nav><!-- <p>hidden</p> -->
			<main><h1>Tea</h1><p>Warm&nbsp;water, <b>calm</b> evening &#8212; yes.</p></main>
			<footer>Imprint</footer></body></html>`);
		expect(page).toEqual({
			title: 'Tea "at" dusk',
			description: 'A short note',
			text: 'Tea\nWarm water, calm evening — yes.'
		});
	});

	it('survives broken and hostile markup quickly', () => {
		const started = performance.now();
		extractPageText('<'.repeat(200_000));
		extractPageText('<div '.repeat(100_000));
		extractPageText('<nav>'.repeat(100_000));
		extractPageText(`<script>${'<p>'.repeat(100_000)}`);
		extractPageText('<!--'.repeat(100_000));
		extractPageText(`<meta ${'a="b" '.repeat(100_000)}>`);
		extractPageText(`<meta ${'a'.repeat(1_000_000)}>`);
		extractPageText(`<meta ${'a = '.repeat(200_000)}>`);
		extractPageText(`<meta ${`a="'b='"`.repeat(100_000)}>`);
		extractPageText(`<meta a${' '.repeat(1_000_000)}>`);
		expect(performance.now() - started).toBeLessThan(1_500);
		expect(extractPageText('<p>unclosed <b>text').text).toBe('unclosed text');
	});

	it('is not confused by letters that get longer in lower case, or by an endless title', () => {
		const page = extractPageText(
			`<title>${'İ'.repeat(2_000)}</title><SCRIPT>secret()</SCRIPT><p>İyi geceler</p>`
		);
		expect(page.text).toBe('İyi geceler');
		expect(page.title).toHaveLength(500);
	});
});
