import { say } from '$lib/server/messages';
import { z } from 'zod';
import { requireAccount } from '$lib/server/auth/accounts';
import { hashPassword } from '$lib/server/auth/password';
import { givenPasswordSchema, newPasswordSchema } from '$lib/server/auth/schemas';
import { startSession } from '$lib/server/auth/sessions';
import { checkCredentials } from '$lib/server/auth/sign-in';
import { setPassword } from '$lib/server/db/queries/accounts';
import { ApiError, userRoute } from '$lib/server/http';

/** Changes one's own password. Every other browser is signed out; this one gets a fresh session. */
export const PUT = userRoute(
	{
		operation: 'account.change_password',
		rateLimit: 'login',
		body: z.object({ current: givenPasswordSchema, next: newPasswordSchema }),
		failure: { code: 'PASSWORD_NOT_CHANGED', message: () => say.refusals.passwordNotChanged }
	},
	async ({ event, user, body }) => {
		const { username } = requireAccount(event);
		const { passwordHash } = await checkCredentials(event, username, body.current).catch(
			(error) => {
				if (!(error instanceof ApiError) || error.code !== 'WRONG_CREDENTIALS') throw error;
				// Nobody was asked for a name here.
				throw new ApiError(401, 'WRONG_CREDENTIALS', say.refusals.wrongCurrentPassword);
			}
		);
		// Otherwise the owner would still know the password they gave out.
		if (body.next === body.current) {
			throw new ApiError(400, 'PASSWORD_UNCHANGED', say.refusals.passwordUnchanged);
		}
		const isChanged = await setPassword(user.id, await hashPassword(body.next), {
			insteadOf: passwordHash
		});
		if (!isChanged) throw new ApiError(401, 'WRONG_CREDENTIALS', say.refusals.wrongCredentials);
		await startSession(event, user.id);
		return new Response(null, { status: 204 });
	}
);
