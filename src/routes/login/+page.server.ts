import { redirect } from '@sveltejs/kit';
import { isLoginRequired } from '$lib/server/auth/current-user';
import { getOwnerAccount } from '$lib/server/db/queries/accounts';
import type { PageServerLoad } from './$types';

/** Only a path on this site. Anything else could send someone elsewhere right after signing in. */
function safeNext(url: URL): string {
	const next = url.searchParams.get('next') ?? '/';
	try {
		const target = new URL(next, url.origin);
		return target.origin === url.origin && next.startsWith('/')
			? target.pathname + target.search
			: '/';
	} catch {
		return '/';
	}
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const next = safeNext(url);
	if (!isLoginRequired() || locals.session) redirect(303, next);
	return { next, hasOwner: (await getOwnerAccount()) !== null };
};
