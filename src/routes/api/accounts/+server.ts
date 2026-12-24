import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { requireOwner } from '$lib/server/auth/accounts';
import { hashPassword } from '$lib/server/auth/password';
import { newPasswordSchema, usernameSchema } from '$lib/server/auth/schemas';
import { createAccount, listAccounts } from '$lib/server/db/queries/accounts';
import { ApiError, userRoute } from '$lib/server/http';

/** Who can sign in. Names and dates only, never how much someone has stored. */
export const GET = userRoute(
	{
		operation: 'accounts.list',
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.accountsNotLoaded }
	},
	async ({ event }) => {
		requireOwner(event);
		return json({ accounts: await listAccounts() });
	}
);

/** There is no public registration: the owner makes accounts and hands over the first password. */
export const POST = userRoute(
	{
		operation: 'accounts.create',
		rateLimit: 'login',
		body: z.object({ username: usernameSchema, password: newPasswordSchema }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.accountNotCreated }
	},
	async ({ event, body }) => {
		requireOwner(event);
		const account = await createAccount({
			username: body.username,
			passwordHash: await hashPassword(body.password),
			role: 'member',
			mustChangePassword: true
		});
		if (!account) throw new ApiError(409, 'USERNAME_TAKEN', say.refusals.nameTaken);
		return json({ accounts: await listAccounts() }, { status: 201 });
	}
);
