import { z } from 'zod';
import { requireAccount } from '$lib/server/auth/accounts';
import { hashPassword } from '$lib/server/auth/password';
import { givenPasswordSchema, newPasswordSchema } from '$lib/server/auth/schemas';
import { startSession } from '$lib/server/auth/sessions';
import { checkCredentials } from '$lib/server/auth/sign-in';
import { setPassword } from '$lib/server/db/queries/accounts';
import { userRoute } from '$lib/server/http';

/** Changes one's own password. Every other browser is signed out; this one gets a fresh session. */
export const PUT = userRoute(
	{
		operation: 'account.change_password',
		rateLimit: 'login',
		body: z.object({ current: givenPasswordSchema, next: newPasswordSchema }),
		failure: { code: 'PASSWORD_NOT_CHANGED', message: 'Your password was not changed.' }
	},
	async ({ event, user, body }) => {
		const { username } = requireAccount(event);
		await checkCredentials(event, username, body.current);
		await setPassword(user.id, await hashPassword(body.next));
		await startSession(event, user.id);
		return new Response(null, { status: 204 });
	}
);
