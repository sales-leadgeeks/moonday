import { lookup } from 'node:dns/promises';
import { connect as connectTcp, isIP, type Socket } from 'node:net';
import { checkServerIdentity, connect as connectTls, type TLSSocket } from 'node:tls';
import { brotliDecompressSync, gunzipSync, inflateSync } from 'node:zlib';
import { assertNotLocalOnly } from './outbound';
import { isPublicAddress } from './public-address';

/**
 * Reads one public web page, for a link the user shared or a page web research asked for.
 *
 * The name is resolved here, every address it gives is checked, and the connection goes to an address
 * that passed, so nothing can change between the check and the use (DNS rebinding). Each redirect
 * starts over. Size, time, ports and content types are limited.
 *
 * It opens its own sockets on purpose. Bun's `fetch` and `node:https` reuse a pooled TLS connection to
 * the same IP address for a different host name, without checking the certificate for that name.
 */

const MAX_REDIRECTS = 4;
const MAX_BYTES = 1_500_000;
const MAX_HEADER_BYTES = 32 * 1024;
const TIMEOUT_MS = 10_000;
const READABLE_TYPES = ['text/html', 'application/xhtml+xml', 'text/plain'];

export type PublicFetchFailure =
	| 'invalid_url'
	| 'not_public'
	| 'unreachable'
	| 'timeout'
	| 'too_many_redirects'
	| 'too_large'
	| 'unsupported_type'
	| 'refused';

export class PublicFetchError extends Error {
	constructor(readonly reason: PublicFetchFailure) {
		super(`The page could not be read (${reason}).`);
		this.name = 'PublicFetchError';
	}
}

export interface PublicPage {
	/** Where the redirects ended. */
	url: string;
	contentType: string;
	text: string;
}

/** Replaceable parts, so tests can stand up their own "internet" on this machine. */
export interface PublicFetchOptions {
	resolve?: (hostname: string) => Promise<string[]>;
	isAllowedAddress?: (address: string) => boolean;
	isAllowedPort?: (port: number) => boolean;
	ca?: string | Buffer;
	timeoutMs?: number;
	maxBytes?: number;
}

/** Parses a link and refuses what could never be a public page, before any lookup. */
export function parsePublicUrl(
	value: string | URL,
	{ isAllowedAddress = isPublicAddress, isAllowedPort }: PublicFetchOptions = {}
): URL {
	let url: URL;
	try {
		url = new URL(value);
	} catch {
		throw new PublicFetchError('invalid_url');
	}
	// Credentials in a link would be sent to the site, and are a common way to disguise its real host.
	if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
		throw new PublicFetchError('invalid_url');
	}
	const port = portOf(url);
	if (!(isAllowedPort?.(port) ?? port === (url.protocol === 'https:' ? 443 : 80))) {
		throw new PublicFetchError('not_public');
	}
	const host = hostOf(url);
	if (isIP(host) ? !isAllowedAddress(host) : isLocalName(host)) {
		throw new PublicFetchError('not_public');
	}
	return url;
}

const portOf = (url: URL) => Number(url.port) || (url.protocol === 'https:' ? 443 : 80);
const hostOf = (url: URL) => url.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '');

/** Names that only mean something on this machine or network. Addresses are checked regardless. */
function isLocalName(host: string): boolean {
	return !host.includes('.') || /\.(localhost|local|internal|lan|home|intranet|arpa)$/i.test(host);
}

/** Settles with `work`, or fails when time is up or the reader has gone, whichever comes first. */
function within<T>(work: Promise<T>, deadline: number, signal?: AbortSignal): Promise<T> {
	return new Promise((resolve, reject) => {
		const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
		const timer = setTimeout(
			() => reject(new PublicFetchError('timeout')),
			Math.max(0, deadline - Date.now())
		);
		signal?.addEventListener('abort', onAbort, { once: true });
		work.then(resolve, reject).finally(() => {
			clearTimeout(timer);
			signal?.removeEventListener('abort', onAbort);
		});
	});
}

async function resolvePublic(
	host: string,
	deadline: number,
	options: PublicFetchOptions,
	signal?: AbortSignal
): Promise<string> {
	const isAllowed = options.isAllowedAddress ?? isPublicAddress;
	if (isIP(host)) return host;
	const findAddresses =
		options.resolve ??
		(async (name: string) => (await lookup(name, { all: true })).map(({ address }) => address));
	const addresses = await within(
		findAddresses(host).catch(() => {
			throw new PublicFetchError('unreachable');
		}),
		deadline,
		signal
	);
	if (addresses.length === 0) throw new PublicFetchError('unreachable');
	// One private address among public ones is not an accident worth working around.
	if (!addresses.every(isAllowed)) throw new PublicFetchError('not_public');
	return addresses[0];
}

type RawResponse = { status: number; headers: Map<string, string>; body: Buffer };

function openSocket(url: URL, address: string, ca: PublicFetchOptions['ca']): Socket {
	const port = portOf(url);
	if (url.protocol === 'http:') return connectTcp({ host: address, port });
	const host = hostOf(url);
	return connectTls({
		host: address,
		port,
		// The certificate must be for the name in the link, not for the address.
		...(isIP(host) ? {} : { servername: host }),
		ALPNProtocols: ['http/1.1'],
		...(ca ? { ca } : {})
	});
}

/**
 * Whether the certificate is for the host in the link. The runtime checks this too, but Bun skips it
 * when the host is an IP address.
 */
function hasOwnCertificate(socket: Socket, url: URL): boolean {
	const certificate = (socket as TLSSocket).getPeerCertificate();
	return checkServerIdentity(hostOf(url), certificate) === undefined;
}

function parseHead(head: string): Pick<RawResponse, 'status' | 'headers'> {
	const [statusLine, ...lines] = head.split('\r\n');
	const status = Number(/^HTTP\/1\.[01] (\d{3})/.exec(statusLine)?.[1]);
	if (!status) throw new PublicFetchError('unreachable');
	const headers = new Map<string, string>();
	for (const line of lines) {
		const colon = line.indexOf(':');
		if (colon > 0)
			headers.set(line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim());
	}
	return { status, headers };
}

function decodeChunked(body: Buffer): Buffer {
	const chunks: Buffer[] = [];
	let offset = 0;
	while (true) {
		const lineEnd = body.indexOf('\r\n', offset);
		if (lineEnd === -1) break;
		const size = parseInt(body.toString('latin1', offset, lineEnd), 16);
		if (size === 0) return Buffer.concat(chunks);
		if (!(size > 0)) break;
		chunks.push(body.subarray(lineEnd + 2, lineEnd + 2 + size));
		offset = lineEnd + 2 + size + 2;
	}
	// The last chunk is missing, so the page is not complete.
	throw new PublicFetchError('unreachable');
}

function decompress(body: Buffer, encoding: string, maxOutputLength: number): Buffer {
	try {
		switch (encoding) {
			case '':
			case 'identity':
				return body;
			case 'gzip':
			case 'x-gzip':
				return gunzipSync(body, { maxOutputLength });
			case 'deflate':
				return inflateSync(body, { maxOutputLength });
			case 'br':
				return brotliDecompressSync(body, { maxOutputLength });
		}
	} catch {
		// Damaged, or a small file that unpacks into a huge one.
		throw new PublicFetchError('too_large');
	}
	throw new PublicFetchError('unsupported_type');
}

function requestOnce(
	url: URL,
	address: string,
	deadline: number,
	options: PublicFetchOptions,
	signal?: AbortSignal
): Promise<RawResponse> {
	const maxBytes = options.maxBytes ?? MAX_BYTES;
	return new Promise((resolve, reject) => {
		const socket = openSocket(url, address, options.ca);
		const chunks: Buffer[] = [];
		let size = 0;
		let head: Pick<RawResponse, 'status' | 'headers'> | undefined;
		let settled = false;

		const finish = (outcome: () => void) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			signal?.removeEventListener('abort', onAbort);
			socket.destroy();
			outcome();
		};
		const fail = (reason: PublicFetchFailure) => finish(() => reject(new PublicFetchError(reason)));
		const timer = setTimeout(() => fail('timeout'), Math.max(0, deadline - Date.now()));
		const onAbort = () => finish(() => reject(new DOMException('Aborted', 'AbortError')));
		signal?.addEventListener('abort', onAbort, { once: true });

		const complete = () => {
			if (!head) return fail('unreachable');
			const { status, headers } = head;
			// Nothing but the headers of a redirect or a refusal is used.
			if (status >= 300) return finish(() => resolve({ status, headers, body: Buffer.alloc(0) }));
			let body: Buffer = Buffer.concat(chunks);
			try {
				if (headers.get('transfer-encoding')?.toLowerCase().includes('chunked')) {
					body = decodeChunked(body);
				} else if (size < Number(headers.get('content-length') ?? 0)) {
					return fail('unreachable');
				}
			} catch {
				return fail('unreachable');
			}
			finish(() => resolve({ status, headers, body }));
		};

		const isSecure = url.protocol === 'https:';
		socket.once(isSecure ? 'secureConnect' : 'connect', () => {
			if (isSecure && !hasOwnCertificate(socket, url)) return fail('unreachable');
			socket.write(
				[
					`GET ${url.pathname}${url.search} HTTP/1.1`,
					`Host: ${url.host}`,
					'User-Agent: Mozilla/5.0 (compatible; link preview)',
					`Accept: ${READABLE_TYPES.join(', ')};q=0.9`,
					'Accept-Encoding: gzip, br, identity',
					'Accept-Language: en, id;q=0.8',
					'Connection: close',
					'',
					''
				].join('\r\n')
			);
		});
		socket.on('data', (data: Buffer) => {
			chunks.push(data);
			size += data.byteLength;
			if (!head) {
				const received = Buffer.concat(chunks);
				const end = received.indexOf('\r\n\r\n');
				if (end === -1) {
					if (size > MAX_HEADER_BYTES) fail('refused');
					return;
				}
				try {
					head = parseHead(received.toString('latin1', 0, end));
				} catch {
					return fail('unreachable');
				}
				const rest = received.subarray(end + 4);
				chunks.splice(0, chunks.length, rest);
				size = rest.byteLength;
				// Only the address of a redirect matters, and an unusable body need not be waited for.
				if (head.status >= 300) return complete();
			}
			if (size > maxBytes) return fail('too_large');
			const length = Number(head.headers.get('content-length'));
			if (head.headers.has('content-length') && size >= length) complete();
			else if (
				head.headers.get('transfer-encoding')?.toLowerCase().includes('chunked') &&
				Buffer.concat(chunks.slice(-2)).subarray(-7).toString('latin1') === '\r\n0\r\n\r\n'
			) {
				complete();
			}
		});
		socket.on('end', complete);
		socket.on('error', () => fail('unreachable'));
		socket.on('close', () => fail('unreachable'));
	});
}

export async function fetchPublicPage(
	link: string,
	options: PublicFetchOptions = {},
	signal?: AbortSignal
): Promise<PublicPage> {
	assertNotLocalOnly('the web');
	const deadline = Date.now() + (options.timeoutMs ?? TIMEOUT_MS);
	let url = parsePublicUrl(link, options);
	signal?.throwIfAborted();

	for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
		const address = await resolvePublic(hostOf(url), deadline, options, signal);
		const { status, headers, body } = await requestOnce(url, address, deadline, options, signal);

		const location = headers.get('location');
		if (status >= 300 && status < 400 && location) {
			let next: URL;
			try {
				next = new URL(location, url);
			} catch {
				throw new PublicFetchError('invalid_url');
			}
			url = parsePublicUrl(next, options);
			continue;
		}
		if (status !== 200) throw new PublicFetchError('refused');

		const contentType = (headers.get('content-type') ?? '').toLowerCase();
		if (!READABLE_TYPES.some((type) => contentType.startsWith(type))) {
			throw new PublicFetchError('unsupported_type');
		}
		const maxBytes = options.maxBytes ?? MAX_BYTES;
		const bytes = decompress(
			body,
			(headers.get('content-encoding') ?? '').toLowerCase(),
			maxBytes * 2
		);
		return { url: url.toString(), contentType, text: decodeText(bytes, contentType) };
	}
	throw new PublicFetchError('too_many_redirects');
}

function decodeText(bytes: Buffer, contentType: string): string {
	const declared =
		/charset=["']?([\w-]+)/.exec(contentType)?.[1] ??
		/<meta[^>]{0,100}charset=["']?([\w-]+)/i.exec(bytes.toString('latin1', 0, 2048))?.[1];
	try {
		return new TextDecoder(declared ?? 'utf-8').decode(bytes);
	} catch {
		return new TextDecoder().decode(bytes);
	}
}
