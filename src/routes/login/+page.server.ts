import { redirect } from '@sveltejs/kit';
import { isLoginRequired } from '$lib/server/auth/current-user';
import { getOwnerAccount } from '$lib/server/db/queries/accounts';
import type { PageServerLoad } from './$types';

/**
 * Only a page of this site. Anything else could send someone elsewhere right after signing in, or let a link of somebody else download
 * all there is.
 */
function safeNext(url: URL): string {
	const next = url.searchParams.get('next') ?? '/';
	try {
		const target = new URL(next, url.origin);
		const path = target.pathname + target.search;
		// The result counts, not the input: `/.//elsewhere` is on this site and still yields `//elsewhere`.
		return target.origin === url.origin && /^\/(?!\/|api(?:\/|$))/i.test(path) ? path : '/';
	} catch {
		return '/';
	}
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const next = safeNext(url);
	const mustChangePassword = locals.session?.mustChangePassword ?? false;
	if (!isLoginRequired() || (locals.session && !mustChangePassword)) redirect(303, next);
	return { next, mustChangePassword, hasOwner: (await getOwnerAccount()) !== null };
};
