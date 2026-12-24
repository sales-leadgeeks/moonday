/**
 * Decides whether an IP address is on the public internet. Everything else — this machine, the home
 * network, a VPN, a cloud provider's metadata service — must never be reachable through a link that
 * someone pasted or a model asked to read.
 */

/** Not globally reachable: IANA special-purpose IPv4 registry, plus multicast and reserved space. */
const BLOCKED_IPV4: ReadonlyArray<[base: string, prefix: number]> = [
	['0.0.0.0', 8],
	['10.0.0.0', 8],
	['100.64.0.0', 10], // carrier NAT, and Tailscale
	['127.0.0.0', 8],
	['169.254.0.0', 16], // link-local, and cloud metadata
	['172.16.0.0', 12],
	['192.0.0.0', 24],
	['192.0.2.0', 24],
	['192.88.99.0', 24],
	['192.168.0.0', 16],
	['198.18.0.0', 15],
	['198.51.100.0', 24],
	['203.0.113.0', 24],
	['224.0.0.0', 4],
	['240.0.0.0', 4]
];

function parseIPv4(address: string): number | null {
	const parts = address.split('.');
	if (parts.length !== 4) return null;
	let value = 0;
	for (const part of parts) {
		if (!/^\d{1,3}$/.test(part) || Number(part) > 255) return null;
		value = value * 256 + Number(part);
	}
	return value;
}

function isWithin(value: number, ranges: ReadonlyArray<[base: string, prefix: number]>): boolean {
	return ranges.some(([base, prefix]) => {
		const size = 2 ** (32 - prefix);
		return Math.floor(value / size) === Math.floor(parseIPv4(base)! / size);
	});
}

/** The eight 16-bit groups of an IPv6 address, or `null` if it is not one. */
function parseIPv6(address: string): number[] | null {
	let text = address.toLowerCase();
	const dotted = /^(.*:)(\d+\.\d+\.\d+\.\d+)$/.exec(text);
	if (dotted) {
		const embedded = parseIPv4(dotted[2]);
		if (embedded === null) return null;
		text = `${dotted[1]}${(embedded >>> 16).toString(16)}:${(embedded & 0xffff).toString(16)}`;
	}
	const halves = text.split('::');
	if (halves.length > 2) return null;
	const groups = (half: string) => (half === '' ? [] : half.split(':'));
	const [head, tail] = [groups(halves[0]), groups(halves[1] ?? '')];
	const missing = 8 - head.length - tail.length;
	if (halves.length === 1 ? missing !== 0 : missing < 1) return null;
	const all = [...head, ...Array<string>(halves.length === 1 ? 0 : missing).fill('0'), ...tail];
	if (!all.every((group) => /^[0-9a-f]{1,4}$/.test(group))) return null;
	return all.map((group) => parseInt(group, 16));
}

function isPublicIPv6(groups: number[]): boolean {
	const [first, second] = groups;
	// Only 2000::/3 is global unicast. That already excludes loopback, unique-local, link-local,
	// multicast, IPv4-mapped and NAT64 addresses.
	if (first >> 13 !== 0b001) return false;
	// Inside it: protocol assignments and Teredo (2001::/23), documentation (2001:db8::/32 and
	// 3fff::/20), and 6to4 (2002::/16), which wraps an arbitrary IPv4 address.
	if (first === 0x2001 && second < 0x0200) return false;
	if (first === 0x2001 && second === 0x0db8) return false;
	if (first === 0x3fff && second < 0x1000) return false;
	return first !== 0x2002;
}

export function isPublicAddress(address: string): boolean {
	const ipv4 = parseIPv4(address);
	if (ipv4 !== null) return !isWithin(ipv4, BLOCKED_IPV4);
	// A zone (`fe80::1%eth0`) only exists on local links, and does not parse here.
	const ipv6 = parseIPv6(address);
	return ipv6 !== null && isPublicIPv6(ipv6);
}

/** This machine, home and company networks, and Tailscale. */
const PRIVATE_IPV4: ReadonlyArray<[base: string, prefix: number]> = [
	['0.0.0.0', 32],
	['10.0.0.0', 8],
	['100.64.0.0', 10],
	['127.0.0.0', 8],
	['169.254.0.0', 16],
	['172.16.0.0', 12],
	['192.168.0.0', 16]
];

/**
 * Decides whether an address surely belongs to this machine or a private network. Not the opposite of
 * `isPublicAddress`: both say no when they are not sure, because each guards something else.
 */
export function isPrivateAddress(address: string): boolean {
	const ipv4 = parseIPv4(address);
	if (ipv4 !== null) return isWithin(ipv4, PRIVATE_IPV4);
	const groups = parseIPv6(address);
	if (groups === null) return false;
	const [first] = groups;
	// ::ffff:192.168.0.1 is an IPv4 address in another spelling.
	if (groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff) {
		return isWithin(groups[6] * 0x10000 + groups[7], PRIVATE_IPV4);
	}
	const isThisMachine = groups.slice(0, 7).every((group) => group === 0) && groups[7] <= 1;
	// fc00::/7 and fe80::/10
	return isThisMachine || first >> 9 === 0b1111110 || first >> 6 === 0b1111111010;
}
