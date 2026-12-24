import { building } from '$app/environment';
import { error, type Handle, type ServerInit } from '@sveltejs/kit';
import { getConfig } from '$lib/server/config';
import { assertEncryptionKeys } from '$lib/server/db/encryption';
import { getRuntimeEnvironment } from '$lib/server/config/runtime';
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

/** Keep the private MVP inaccessible from non-loopback clients. */
export const handle: Handle = ({ event, resolve }) => {
	if (building) return resolve(event);

	// SvelteKit's dev/preview servers throw when the socket is already gone;
	// treat an unknown address as non-loopback (fail closed with a 403).
	let address: string | undefined;
	try {
		address = event.getClientAddress();
	} catch {
		address = undefined;
	}
	if (!isLoopbackAddress(address)) {
		throw error(403, LOCAL_ONLY_MESSAGE);
	}

	// A server-side `event.fetch` to our own routes runs this hook again with a Host-less
	// Request; the parent request has already passed the Host check.
	if (
		!event.isSubRequest &&
		!isAllowedHost(event.request.headers.get('host'), getRuntimeEnvironment().ORIGIN)
	) {
		throw error(403, LOCAL_ONLY_MESSAGE);
	}
	return resolve(event);
};
