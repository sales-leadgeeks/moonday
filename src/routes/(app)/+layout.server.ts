import type { LayoutServerLoad } from './$types';

/** Who is signed in, for the frame around every page. `null` when nobody has to sign in. */
export const load: LayoutServerLoad = ({ locals }) => ({
	account: locals.session
		? {
				userId: locals.session.user.id,
				username: locals.session.username,
				role: locals.session.role
			}
		: null
});
