import { describe, expect, it } from 'vitest';
import { isSameOriginFetch, isTrustedRequest } from './same-origin';

const withSite = (value?: string) =>
	new Headers(value === undefined ? {} : { 'Sec-Fetch-Site': value });

describe('isSameOriginFetch', () => {
	it('allows same-origin fetches and user-initiated navigations', () => {
		expect(isSameOriginFetch(withSite('same-origin'))).toBe(true);
		expect(isSameOriginFetch(withSite('none'))).toBe(true);
		expect(isSameOriginFetch(withSite(' Same-Origin '))).toBe(true);
	});

	it('allows requests without the header (non-browser clients)', () => {
		expect(isSameOriginFetch(withSite())).toBe(true);
	});

	it('rejects cross-site, same-site, empty and unknown values', () => {
		expect(isSameOriginFetch(withSite('cross-site'))).toBe(false);
		expect(isSameOriginFetch(withSite('same-site'))).toBe(false);
		expect(isSameOriginFetch(withSite(''))).toBe(false);
		expect(isSameOriginFetch(withSite('whatever'))).toBe(false);
	});
});

describe('isTrustedRequest', () => {
	const request = (method: string, headers: Record<string, string>) =>
		new Request('http://localhost/api/mood', { method, headers });
	const host = { Host: 'localhost:5180' };

	it.each([
		['a page of our own', { ...host, Origin: 'http://localhost:5180' }],
		['the configured public origin', { Host: '127.0.0.1:3000', Origin: 'https://moon.example' }],
		['a client that is not a browser', host]
	])('accepts a change from %s', (_, headers) => {
		expect(isTrustedRequest(request('POST', headers), 'https://moon.example/')).toBe(true);
	});

	it.each([
		['another site', { ...host, Origin: 'https://evil.example' }],
		['another port on this machine', { ...host, Origin: 'http://localhost:9999' }],
		['a sandboxed page', { ...host, Origin: 'null' }],
		['a look-alike of our origin', { ...host, Origin: 'http://localhost:5180.evil.example' }],
		['a browser that says it is cross-site', { ...host, 'Sec-Fetch-Site': 'cross-site' }],
		['a sibling site', { ...host, 'Sec-Fetch-Site': 'same-site' }]
	])('refuses a change from %s', (_, headers) => {
		for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
			expect(isTrustedRequest(request(method, headers), undefined)).toBe(false);
		}
	});
});
