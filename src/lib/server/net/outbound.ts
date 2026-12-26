import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { getConfig } from '../config';
import { getRuntimeEnvironment } from '../config/runtime';
import { say } from '../messages';
import { isPrivateAddress } from './public-address';

/**
 * The only way out. Every request this server makes on its own goes through `outboundFetch` (a lint rule
 * sees to that), and web pages through `public-fetch.ts`, so that "local only" can be promised in two
 * places and does not depend on every feature remembering it.
 */

/** Something wanted to leave this machine and network while that is not allowed. Names the host only. */
export class LocalOnlyError extends Error {
	readonly code = 'LOCAL_ONLY' as const;

	constructor(
		readonly host: string,
		message = `MOONDAY_LOCAL_ONLY is on, so nothing is sent to ${host}.`
	) {
		super(message);
		this.name = 'LocalOnlyError';
	}
}

export const isLocalOnly = () => getConfig().localOnly;

/** Fails where local-only mode forbids a feature as a whole, whatever address it would use. */
export function assertNotLocalOnly(feature: string): void {
	if (isLocalOnly()) throw new LocalOnlyError(feature);
}

/** This machine or a private network. A name counts only if everything it resolves to does. */
export async function isLocalHost(host: string): Promise<boolean> {
	const name = host.replace(/^\[|\]$/g, '');
	if (isIP(name)) return isPrivateAddress(name);
	try {
		const addresses = await lookup(name, { all: true });
		return addresses.length > 0 && addresses.every(({ address }) => isPrivateAddress(address));
	} catch {
		return false;
	}
}

/** A database elsewhere would receive everything MOONDAY keeps. */
export async function assertLocalDatabase(hosts: readonly string[]): Promise<void> {
	if (!isLocalOnly()) return;
	for (const host of hosts) {
		// A path is a socket on this machine.
		if (host.startsWith('/') || (await isLocalHost(host))) continue;
		throw new LocalOnlyError(
			host,
			`MOONDAY_LOCAL_ONLY is on, but the database is at ${host}, which is not on this machine or network.`
		);
	}
}

/**
 * Bun sends every request through `HTTP_PROXY`, even one to 127.0.0.1, so a local address alone proves
 * nothing. Only the entries of `NO_PROXY` that Bun surely honours count: the exact name, or everything.
 */
function assertNoProxy({ protocol, hostname }: URL): void {
	const name = protocol === 'https:' ? 'HTTPS_PROXY' : 'HTTP_PROXY';
	const environment = getRuntimeEnvironment();
	const setting = (key: string) => environment[key] || environment[key.toLowerCase()];
	if (!setting(name)) return;
	// Where both are set, Bun goes by the small letters, even when nothing stands there.
	const exceptions = environment.no_proxy === undefined ? 'NO_PROXY' : 'no_proxy';
	const direct = (environment[exceptions] ?? '').split(',').map((entry) => entry.trim());
	if (direct.includes('*') || direct.includes(hostname)) return;
	throw new LocalOnlyError('a proxy', say.refusals.proxyInBetween(name, hostname, exceptions));
}

/**
 * `fetch` for a service from the configuration. With `mustBeLocal`, or in local-only mode, it refuses every
 * address outside this machine and its private network, and does not follow a redirect that could lead there.
 */
export async function outboundFetch(
	input: string | URL,
	init: RequestInit = {},
	{ mustBeLocal = false }: { mustBeLocal?: boolean } = {}
): Promise<Response> {
	const url = new URL(input);
	// Bun ends every request after five minutes by itself. A slow model at home may need longer, and whoever asks sets a limit.
	const request = { ...init, timeout: false };
	if (!mustBeLocal && !isLocalOnly()) {
		// A proxy cannot help with an address on this machine, but it would read everything that is sent there. Bun offers no
		// way around one for a single request, and reads `NO_PROXY` only when it starts, so whoever runs it has to say so.
		const isHere = /^(?:localhost|127(?:\.\d+){3}|\[::1\])$/.test(url.hostname);
		if (isHere) assertNoProxy(url);
		return globalThis.fetch(input, request);
	}
	if (!(await isLocalHost(url.hostname))) throw new LocalOnlyError(url.hostname);
	assertNoProxy(url);
	return globalThis.fetch(input, { ...request, redirect: 'error' });
}
