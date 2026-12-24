/**
 * Slows down guessing. After a few wrong passwords for a name, each further attempt has to wait twice as
 * long as the one before. Counted per name, because behind a proxy every client has the same address.
 *
 * In memory on purpose: a restart is not something a visitor can cause, and nothing about failed attempts
 * needs to be kept.
 */
const FREE_ATTEMPTS = 5;
const FIRST_WAIT_MS = 5_000;
const LONGEST_WAIT_MS = 15 * 60_000;
/** Attempts are forgotten after this long without a new one. */
const MEMORY_MS = 60 * 60_000;
const MAX_NAMES = 1_000;

type Attempts = { count: number; last: number };
const attempts = new Map<string, Attempts>();

function current(name: string, now: number): Attempts | undefined {
	const record = attempts.get(name);
	if (record && now - record.last > MEMORY_MS) {
		attempts.delete(name);
		return undefined;
	}
	return record;
}

/** How long this name still has to wait, in milliseconds; 0 when it may try. */
export function waitBeforeAttempt(name: string, now = Date.now()): number {
	const record = current(name, now);
	if (!record || record.count < FREE_ATTEMPTS) return 0;
	const wait = Math.min(FIRST_WAIT_MS * 2 ** (record.count - FREE_ATTEMPTS), LONGEST_WAIT_MS);
	return Math.max(0, record.last + wait - now);
}

/** Counts an attempt before it is checked, so that many at once cannot slip through together. */
export function recordAttempt(name: string, now = Date.now()): void {
	const count = (current(name, now)?.count ?? 0) + 1;
	// Re-inserting keeps the map ordered by last attempt, so the oldest goes first.
	attempts.delete(name);
	if (attempts.size >= MAX_NAMES) attempts.delete(attempts.keys().next().value!);
	attempts.set(name, { count, last: now });
}

export function forgetAttempts(name: string): void {
	attempts.delete(name);
}

export function resetThrottle(): void {
	attempts.clear();
}
