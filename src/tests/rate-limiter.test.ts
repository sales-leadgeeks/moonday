import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enforceRateLimit, RATE_LIMITS } from '../lib/server/http/rate-limit';
import {
	checkRateLimit,
	MAX_TRACKED_IDENTIFIERS,
	resetRateLimits,
	trackedIdentifierCount
} from '../lib/server/rateLimiter';
import { apiEvent } from './helpers/api-event';

describe('rate limiter', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		resetRateLimits();
	});
	afterEach(() => {
		vi.useRealTimers();
		resetRateLimits();
	});

	it('allows the limit, refuses the next, and starts over with a new window', () => {
		const options = { limit: 2, windowMs: 1_000 };
		expect(checkRateLimit('a', options)).toMatchObject({ success: true, remaining: 1 });
		expect(checkRateLimit('a', options)).toMatchObject({ success: true, remaining: 0 });
		expect(checkRateLimit('a', options)).toMatchObject({ success: false, remaining: 0 });
		expect(checkRateLimit('b', options).success).toBe(true);
		vi.advanceTimersByTime(1_001);
		expect(checkRateLimit('a', options).success).toBe(true);
	});

	it('never tracks more than its bound and frees finished windows first', () => {
		const long = { limit: 1, windowMs: 60_000 };
		checkRateLimit('short-lived', { limit: 1, windowMs: 10 });
		for (let index = 1; index < MAX_TRACKED_IDENTIFIERS; index++) checkRateLimit(`c${index}`, long);
		expect(trackedIdentifierCount()).toBe(MAX_TRACKED_IDENTIFIERS);

		vi.advanceTimersByTime(20);
		checkRateLimit('newcomer', long);
		expect(trackedIdentifierCount()).toBe(MAX_TRACKED_IDENTIFIERS);
		// The finished window made room, so nobody who is still limited was forgotten.
		expect(checkRateLimit('c1', long).success).toBe(false);

		for (let index = 0; index < 500; index++) checkRateLimit(`flood${index}`, long);
		expect(trackedIdentifierCount()).toBeLessThanOrEqual(MAX_TRACKED_IDENTIFIERS);
		expect(checkRateLimit('flood499', long).success).toBe(false);
	});

	it('gives each kind of request its own budget', () => {
		const event = apiEvent('POST', '/api/reflections');
		for (let index = 0; index < RATE_LIMITS.chat.limit; index++) enforceRateLimit(event, 'chat');
		expect(() => enforceRateLimit(event, 'chat')).toThrow(
			expect.objectContaining({ status: 429, code: 'TOO_MANY_REQUESTS' })
		);
		expect(() => enforceRateLimit(event, 'reflection')).not.toThrow();
	});
});
