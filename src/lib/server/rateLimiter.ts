interface RateLimitRecord {
	count: number;
	resetTime: number;
}

/** Upper bound on tracked clients, so a flood of addresses cannot grow the map without end. */
export const MAX_TRACKED_IDENTIFIERS = 5_000;

const rateLimitStore = new Map<string, RateLimitRecord>();

export interface RateLimitOptions {
	limit: number; // Max number of requests allowed in the window
	windowMs: number; // Time window in milliseconds
}

/** Drops finished windows; if every window is still open, drops the ones opened first. */
function makeRoom(now: number) {
	for (const [identifier, record] of rateLimitStore) {
		if (now > record.resetTime) rateLimitStore.delete(identifier);
	}
	for (const identifier of rateLimitStore.keys()) {
		if (rateLimitStore.size < MAX_TRACKED_IDENTIFIERS) return;
		rateLimitStore.delete(identifier);
	}
}

/** Number of clients currently tracked. */
export function trackedIdentifierCount(): number {
	return rateLimitStore.size;
}

export function resetRateLimits(): void {
	rateLimitStore.clear();
}

/**
 * Checks if a client identifier has exceeded the rate limit.
 * Returns details about the rate limit status.
 */
export function checkRateLimit(
	identifier: string,
	options: RateLimitOptions
): {
	success: boolean;
	limit: number;
	remaining: number;
	resetTime: number;
} {
	const now = Date.now();
	let record = rateLimitStore.get(identifier);

	if (!record || now > record.resetTime) {
		// Re-inserting moves the entry to the end, which keeps the map ordered by window start.
		rateLimitStore.delete(identifier);
		if (rateLimitStore.size >= MAX_TRACKED_IDENTIFIERS) makeRoom(now);
		record = { count: 0, resetTime: now + options.windowMs };
		rateLimitStore.set(identifier, record);
	}

	record.count++;
	return {
		success: record.count <= options.limit,
		limit: options.limit,
		remaining: Math.max(0, options.limit - record.count),
		resetTime: record.resetTime
	};
}
