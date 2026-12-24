import { say } from '$lib/server/messages';
import type { RequestEvent } from '@sveltejs/kit';
import { knownDevice } from '../auth/device';
import { getConfig } from '../config';
import { checkRateLimit } from '../rateLimiter';
import { ApiError } from './errors';

type RateLimitPolicy = {
	limit: number;
	windowMs: number;
	/** The limit guards paid AI usage, so it is lifted while replies are scripted. */
	paid?: true;
};

const MINUTE = 60_000;

/** Every costly or mutating route names one of these. Each has its own budget per client. */
export const RATE_LIMITS = {
	chat: { limit: 15, windowMs: MINUTE, paid: true },
	reflection: { limit: 5, windowMs: MINUTE, paid: true },
	narrative: { limit: 5, windowMs: MINUTE, paid: true },
	recap: { limit: 10, windowMs: MINUTE, paid: true },
	transcription: { limit: 20, windowMs: MINUTE, paid: true },
	speech: { limit: 60, windowMs: MINUTE },
	/** While somebody types; each request reads everything they have. */
	search: { limit: 90, windowMs: MINUTE },
	linkPreview: { limit: 20, windowMs: MINUTE },
	export: { limit: 20, windowMs: MINUTE },
	import: { limit: 20, windowMs: MINUTE },
	/** On top of the growing wait per name (`auth/throttle.ts`); each attempt costs a slow hash. */
	login: { limit: 20, windowMs: MINUTE },
	write: { limit: 120, windowMs: MINUTE }
} as const satisfies Record<string, RateLimitPolicy>;

export type RateLimitName = keyof typeof RATE_LIMITS;

/** Per person where people sign in: behind a proxy they all come from the same address. */
function clientKey(event: RequestEvent): string {
	const person = event.locals?.session?.user.id;
	if (person) return person;
	// A browser that has signed in here before; strangers cannot use up its budget.
	const device = knownDevice(event);
	if (device) return `device:${device}`;
	try {
		return event.getClientAddress();
	} catch {
		// The socket is already gone; such requests share one budget.
		return 'unknown';
	}
}

export function enforceRateLimit(event: RequestEvent, name: RateLimitName): void {
	const policy: RateLimitPolicy = RATE_LIMITS[name];
	if (policy.paid && getConfig().ai.fake) return;

	const { success, resetTime } = checkRateLimit(`${name}:${clientKey(event)}`, policy);
	if (success) return;
	throw new ApiError(429, 'TOO_MANY_REQUESTS', say.refusals.tooMuchAtOnce, {
		'Retry-After': String(Math.max(1, Math.ceil((resetTime - Date.now()) / 1000)))
	});
}
