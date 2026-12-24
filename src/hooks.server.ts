import { building } from '$app/environment';
import { error, type Handle, type ServerInit } from '@sveltejs/kit';
import { getConfig } from '$lib/server/config';
import { getRuntimeEnvironment } from '$lib/server/config/runtime';
import {
	isAllowedHost,
	isLoopbackAddress,
	LOCAL_ONLY_MESSAGE
} from '$lib/server/security/loopback';

/** A configuration that must never serve anyone stops the server instead of failing per request. */
export const init: ServerInit = () => {
	if (!building) getConfig();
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
