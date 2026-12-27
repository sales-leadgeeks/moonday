import { building, dev } from '$app/environment';
import {
	error,
	redirect,
	type Handle,
	type HandleServerError,
	type RequestEvent,
	type ServerInit
} from '@sveltejs/kit';
import { chooseLocale, LOCALE_COOKIE } from '$lib/i18n/locale';
import { runInBackground } from '$lib/server/background';
import { getConfig } from '$lib/server/config';
import { assertEncryptionKeys } from '$lib/server/db/encryption';
import { getRuntimeEnvironment } from '$lib/server/config/runtime';
import { inLocale } from '$lib/server/locale';
import { say } from '$lib/server/messages';
import { errorResponse, failureResponse } from '$lib/server/http/errors';
import { logError } from '$lib/server/logging';
import { applySecurityHeaders } from '$lib/server/security/headers';
import { isTrustedRequest } from '$lib/server/security/same-origin';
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
	for (const warning of getConfig().warnings) console.warn(warning);
	assertEncryptionKeys();
	await import('$lib/server/db/client');
	const { assertKeyMatchesData } = await import('$lib/server/db/key-check');
	await assertKeyMatchesData();
	const { lookAfterReadableRest } = await import('$lib/server/db/readable-rest');
	runInBackground('encrypt_readable_rest', lookAfterReadableRest);
	const { warmUpRules } = await import('$lib/server/chat/safety');
	runInBackground('warm_up_rules', warmUpRules);
	if (getConfig().features.vectorSearch) {
		// In the background: the first reply must not wait for a model that takes seconds to load.
		const { embeddingService } = await import('$lib/server/ai/embeddings');
		void embeddingService.prepare().then(async () => {
			// What was saved while the model was not there yet, for example during the first download.
			const { indexRestoredMemories } = await import('$lib/server/memory/backfill');
			runInBackground('index_memories', indexRestoredMemories);
		});
	}
	if (getConfig().auth.required) {
		const { prepareDecoy } = await import('$lib/server/auth/password');
		void prepareDecoy();
	}
	// The development server ends by itself, and at once.
	if (!dev) stopWhenAsked();
};

/** SvelteKit would print the whole error, and the one of a failed query holds what was asked for. */
export const handleError: HandleServerError = ({ error: failure, event, status, message }) => {
	if (status !== 404) {
		logError('request.failed', failure, { route: event.route.id ?? 'unknown', status });
		// While developing, the place matters more, and the data is invented.
		if (dev) console.error(failure);
	}
	return { message };
};

/** How long open connections may take to finish once the process has been asked to stop. */
const GRACE_MS = 10_000;

/**
 * The adapter stops accepting requests on SIGTERM and SIGINT, but leaves the database open, and that alone
 * keeps the process running. So the database is closed when the last connection has ended, or after a grace
 * period, and the process ends.
 */
function stopWhenAsked() {
	const stop = async () => {
		const { closeDatabase } = await import('$lib/server/db/client');
		// A database that no longer answers would keep the program from ending.
		await closeDatabase({ timeout: 5 }).catch(() => {});
		process.exit(0);
	};
	process.once('sveltekit:shutdown', () => void stop());
	for (const signal of ['SIGTERM', 'SIGINT'] as const) {
		process.once(signal, () => setTimeout(() => void stop(), GRACE_MS));
	}
}

function refuse(event: RequestEvent, code: string, message: string): Response {
	if (event.route.id?.startsWith('/api/')) return errorResponse(403, code, message);
	throw error(403, message);
}

/** What can be reached without signing in: signing in itself, and the health checks. */
const PUBLIC_ROUTES = new Set(['/login', '/api/session', '/api/health/live', '/api/health/ready']);

/**
 * Finds out who is asking and, when people have to sign in, sends everyone else to the sign-in page.
 * This comes after the loopback, host and origin checks and replaces none of them. It covers every
 * route, so a new one is protected without doing anything for it.
 */
async function turnAwayStrangers(event: RequestEvent): Promise<Response | null> {
	event.locals.session = null;
	if (!getConfig().auth.required) return null;
	const isApi = Boolean(event.route.id?.startsWith('/api/'));
	try {
		// Imported here for the same reason as in `init`: the database opens there first.
		const { resolveSession } = await import('$lib/server/auth/sessions');
		event.locals.session = await resolveSession(event);
	} catch (failure) {
		if (PUBLIC_ROUTES.has(event.route.id ?? '')) return null;
		if (isApi) return failureResponse(failure, { operation: 'session.resolve', event });
		logError('session.resolve_failed', failure, { operation: 'resolve' });
		throw error(503, 'MOONDAY cannot reach its database right now. Please try again in a moment.');
	}
	const { session } = event.locals;
	if (PUBLIC_ROUTES.has(event.route.id ?? '')) return null;
	if (session && !session.mustChangePassword) return null;
	if (session && event.route.id === '/api/account/password') return null;
	if (isApi) {
		return session
			? errorResponse(403, 'NEW_PASSWORD_REQUIRED', say.refusals.ownPasswordFirst)
			: errorResponse(401, 'SIGN_IN_REQUIRED', say.refusals.signInFirst);
	}
	const { pathname, search } = event.url;
	throw redirect(303, `/login?${new URLSearchParams({ next: pathname + search })}`);
}

/** Who may talk to this server at all, before any route sees the request. */
export const handle: Handle = async ({ event, resolve }) => {
	if (building) return resolve(event);

	// SvelteKit's dev/preview servers throw when the socket is already gone;
	// treat an unknown address as non-loopback (fail closed with a 403).
	let address: string | undefined;
	try {
		address = event.getClientAddress();
	} catch {
		address = undefined;
	}
	if (!isLoopbackAddress(address)) return refuse(event, 'LOCAL_ONLY', LOCAL_ONLY_MESSAGE);

	// A server-side `event.fetch` to our own routes runs this hook again with a Host-less
	// Request; the parent request has already passed these checks.
	const { ORIGIN } = getRuntimeEnvironment();
	if (!event.isSubRequest) {
		if (!isAllowedHost(event.request.headers.get('host'), ORIGIN)) {
			return refuse(event, 'LOCAL_ONLY', LOCAL_ONLY_MESSAGE);
		}
		// Page links may come from anywhere; the API answers only MOONDAY itself. Form actions are
		// covered by SvelteKit's own origin check and by this one.
		// The matched route decides, because the path can be written in more than one way.
		const isPageView =
			event.request.method === 'GET' &&
			!event.isDataRequest &&
			!event.route.id?.startsWith('/api/');
		if (!isPageView && !isTrustedRequest(event.request, ORIGIN)) {
			return refuse(event, 'CROSS_SITE_REQUEST', 'Cross-site requests are not allowed.');
		}
	}

	const locale = chooseLocale(
		event.cookies.get(LOCALE_COOKIE),
		event.request.headers.get('accept-language')
	);
	return inLocale(locale, async () => {
		const response =
			(await turnAwayStrangers(event)) ??
			(await resolve(event, {
				transformPageChunk: ({ html }) => html.replace('%moonday.lang%', locale)
			}));
		applySecurityHeaders(response, ORIGIN);
		return response;
	});
};
