import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { getConfig } from '../config';
import { getRuntimeEnvironment } from '../config/runtime';
import { isPublicAddress } from './public-address';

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
	if (isIP(name)) return !isPublicAddress(name);
	try {
		const addresses = await lookup(name, { all: true });
		return addresses.length > 0 && addresses.every(({ address }) => !isPublicAddress(address));
	} catch {
		return false;
	}
}

/** A database elsewhere would receive everything MOONDAY keeps. Without a host it is a socket on this machine. */
export async function assertLocalDatabase(connectionString: string): Promise<void> {
	if (!isLocalOnly()) return;
	const { hostname } = new URL(connectionString);
	if (!hostname || (await isLocalHost(hostname))) return;
	throw new LocalOnlyError(
		hostname,
		`MOONDAY_LOCAL_ONLY is on, but DATABASE_URL points to ${hostname}, which is not on this machine or network.`
	);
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
	const direct = (setting('NO_PROXY') ?? '').split(',').map((entry) => entry.trim());
	if (direct.includes('*') || direct.includes(hostname)) return;
	throw new LocalOnlyError(
		'a proxy',
		`${name} is set, so this would not stay on your network. Add ${hostname} to NO_PROXY.`
	);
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
	if (!mustBeLocal && !isLocalOnly()) return globalThis.fetch(input, init);
	const url = new URL(input);
	if (!(await isLocalHost(url.hostname))) throw new LocalOnlyError(url.hostname);
	assertNoProxy(url);
	return globalThis.fetch(input, { ...init, redirect: 'error' });
}
