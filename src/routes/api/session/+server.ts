import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { isLoginRequired } from '$lib/server/auth/current-user';
import { rememberDevice } from '$lib/server/auth/device';
import { givenPasswordSchema } from '$lib/server/auth/schemas';
import { endSession, startSession } from '$lib/server/auth/sessions';
import { checkCredentials } from '$lib/server/auth/sign-in';
import { deleteSessionsOf } from '$lib/server/db/queries/sessions';
import { ApiError, apiRoute } from '$lib/server/http';

/** Signs in. Always starts a new session, so a token from before can never become a signed-in one. */
export const POST = apiRoute(
	{
		operation: 'session.start',
		rateLimit: 'login',
		body: z.object({ username: z.string().min(1).max(100), password: givenPasswordSchema }),
		failure: { code: 'SIGN_IN_FAILED', message: () => say.refusals.signInFailed }
	},
	async ({ event, body }) => {
		if (!isLoginRequired()) {
			throw new ApiError(409, 'SIGN_IN_NOT_NEEDED', say.refusals.signInNotNeeded);
		}
		const account = await checkCredentials(event, body.username, body.password);
		const { userId, username, role, mustChangePassword } = account;
		await startSession(event, userId, account.passwordHash);
		rememberDevice(event, username);
		return json({ account: { userId, username, role }, mustChangePassword });
	}
);

/** Signs out here, or with `everywhere` in every browser. Harmless when nobody is signed in. */
export const DELETE = apiRoute(
	{
		operation: 'session.end',
		rateLimit: 'write',
		body: z.object({ everywhere: z.boolean().default(false) }),
		bodyOptional: true,
		failure: { code: 'SIGN_OUT_FAILED', message: () => say.refusals.signOutFailed }
	},
	async ({ event, body }) => {
		const { session } = event.locals;
		if (body.everywhere && session) await deleteSessionsOf(session.user.id);
		await endSession(event);
		return new Response(null, { status: 204 });
	}
);
