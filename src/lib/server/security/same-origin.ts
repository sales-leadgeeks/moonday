/**
 * Keeps other websites, open in the same browser, from using MOONDAY's API.
 *
 * Browsers send `Sec-Fetch-Site` on every request. We allow:
 * - `same-origin`: a fetch or link from MOONDAY's own pages;
 * - `none`: a user-initiated navigation (typed URL, bookmark, download);
 * - absent: non-browser clients such as curl, which the hook's loopback and
 *   Host checks already confine to this machine.
 * Anything else (`cross-site`, `same-site`, an empty or unknown value) is
 * rejected, so another site cannot trigger an export or change anything.
 */
const ALLOWED_FETCH_SITES = new Set(['same-origin', 'none']);
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function isSameOriginFetch(headers: Headers): boolean {
	const site = headers.get('sec-fetch-site');
	if (site === null) return true;
	return ALLOWED_FETCH_SITES.has(site.trim().toLowerCase());
}

/**
 * Whether the `Origin` header names this installation: the host the request was sent to, or the
 * configured public origin. `null`, sent by sandboxed and local pages, names nobody.
 */
function isOwnOrigin(origin: string, host: string | null, configured: string | undefined): boolean {
	try {
		const { host: originHost, origin: normalized } = new URL(origin);
		if (host && originHost === host.trim().toLowerCase()) return true;
		return Boolean(configured) && normalized === new URL(configured!).origin;
	} catch {
		return false;
	}
}

/** Decides from the headers alone, so it also covers browsers that send only one of the two. */
export function isTrustedRequest(request: Request, configuredOrigin: string | undefined): boolean {
	if (!isSameOriginFetch(request.headers)) return false;
	if (SAFE_METHODS.has(request.method)) return true;
	const origin = request.headers.get('origin');
	return origin === null || isOwnOrigin(origin, request.headers.get('host'), configuredOrigin);
}
