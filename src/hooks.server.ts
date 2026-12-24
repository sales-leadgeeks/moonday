import { building } from '$app/environment';
import { error, type Handle, type RequestEvent, type ServerInit } from '@sveltejs/kit';
import { getConfig } from '$lib/server/config';
import { assertEncryptionKeys } from '$lib/server/db/encryption';
import { getRuntimeEnvironment } from '$lib/server/config/runtime';
import { errorResponse } from '$lib/server/http/errors';
import { applySecurityHeaders } from '$lib/server/security/headers';
import { isTrustedRequest } from '$lib/server/security/same-origin';
import {
	isAllowedHost,
	isLoopbackAddress,
	LOCAL_ONLY_MESSAGE
} from '$lib/server/security/loopback';

/**
 * Runs before the first request is accepted, so a server that cannot work stops with a clear error.
 *
 * Opening the database here is also a correctness fix. Routes are imported on demand, and when several
 * first requests import the client at once, Bun gives all but the first a module whose top-level
 * `await` has not finished, with `db` still undefined.
 */
export const init: ServerInit = async () => {
	if (building) return;
	getConfig();
	assertEncryptionKeys();
	await import('$lib/server/db/client');
	const { assertKeyMatchesData } = await import('$lib/server/db/key-check');
	await assertKeyMatchesData();
};

function refuse(event: RequestEvent, code: string, message: string): Response {
	if (event.route.id?.startsWith('/api/')) return errorResponse(403, code, message);
	throw error(403, message);
}

/** Who may talk to this server at all, before any route sees the request. */
export const handle: Handle = async ({ event, resolve }) => {
	if (building) return resolve(event);

	// SvelteKit's dev/preview servers throw when the socket is already gone;
	// treat an unknown address as non-loopback (fail closed with a 403).
	let address: string | undefined;
	try {
		address = event.getClientAddress();
	} catch {
		address = undefined;
	}
	if (!isLoopbackAddress(address)) return refuse(event, 'LOCAL_ONLY', LOCAL_ONLY_MESSAGE);

	// A server-side `event.fetch` to our own routes runs this hook again with a Host-less
	// Request; the parent request has already passed these checks.
	const { ORIGIN } = getRuntimeEnvironment();
	if (!event.isSubRequest) {
		if (!isAllowedHost(event.request.headers.get('host'), ORIGIN)) {
			return refuse(event, 'LOCAL_ONLY', LOCAL_ONLY_MESSAGE);
		}
		// Page links may come from anywhere; the API answers only MOONDAY itself. Form actions are
		// covered by SvelteKit's own origin check and by this one.
		// The matched route decides, because the path can be written in more than one way.
		const isPageView =
			event.request.method === 'GET' &&
			!event.isDataRequest &&
			!event.route.id?.startsWith('/api/');
		if (!isPageView && !isTrustedRequest(event.request, ORIGIN)) {
			return refuse(event, 'CROSS_SITE_REQUEST', 'Cross-site requests are not allowed.');
		}
	}

	const response = await resolve(event);
	applySecurityHeaders(response, ORIGIN);
	return response;
};
