/**
 * Headers for every response the application renders. The Content-Security-Policy is not here:
 * SvelteKit writes it, because it needs a nonce for each page (`csp` in `vite.config.ts`).
 */
const HEADERS: Record<string, string> = {
	'X-Content-Type-Options': 'nosniff',
	// For browsers that do not know `frame-ancestors`.
	'X-Frame-Options': 'DENY',
	// A link in a reply must not tell its destination where it was opened from.
	'Referrer-Policy': 'no-referrer',
	// And a browser must not look up where links lead before anybody has followed one.
	'X-DNS-Prefetch-Control': 'off',
	'Cross-Origin-Opener-Policy': 'same-origin',
	'Cross-Origin-Resource-Policy': 'same-origin',
	// Dictation is the only device access MOONDAY ever asks for.
	'Permissions-Policy':
		'microphone=(self), camera=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), midi=(), display-capture=()'
};

export function applySecurityHeaders(response: Response, publicOrigin: string | undefined): void {
	for (const [name, value] of Object.entries(HEADERS)) response.headers.set(name, value);
	// Judged by the configured origin: behind a proxy, and by default, the request URL cannot tell.
	if (publicOrigin?.startsWith('https://')) {
		response.headers.set('Strict-Transport-Security', 'max-age=31536000');
	}
	// Pages and API answers hold personal data; only the hashed build assets, which do not pass here,
	// may be kept by a cache.
	if (!response.headers.has('Cache-Control')) response.headers.set('Cache-Control', 'no-store');
}
