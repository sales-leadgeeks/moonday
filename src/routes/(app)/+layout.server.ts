import { describeAiOffer } from '$lib/server/privacy';
import type { LayoutServerLoad } from './$types';

/** What works here, and who is signed in: `null` when nobody has to sign in. */
export const load: LayoutServerLoad = ({ locals }) => ({
	ai: describeAiOffer(),
	account: locals.session
		? {
				userId: locals.session.user.id,
				username: locals.session.username,
				role: locals.session.role
			}
		: null
});
