import { runInBackground } from '$lib/server/background';
import { forgetDeleted } from '$lib/server/db/client';
import { say } from '$lib/server/messages';
import { z } from 'zod';
import { requireOwner } from '$lib/server/auth/accounts';
import { hashPassword } from '$lib/server/auth/password';
import { newPasswordSchema } from '$lib/server/auth/schemas';
import { getAccount, removeMember, setPassword } from '$lib/server/db/queries/accounts';
import { notFound, userRoute } from '$lib/server/http';

const params = z.object({ id: z.uuid() });

/** Gives a member a new password when they have lost theirs, and signs them out everywhere. */
export const PATCH = userRoute(
	{
		operation: 'accounts.reset_password',
		rateLimit: 'login',
		params,
		body: z.object({ password: newPasswordSchema }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.otherPasswordNotChanged }
	},
	async ({ event, params: { id }, body }) => {
		requireOwner(event);
		// The owner's own password needs the current one, which this route does not ask for.
		if ((await getAccount(id))?.role !== 'member') throw notFound('account');
		await setPassword(id, await hashPassword(body.password), { mustChange: true });
		return new Response(null, { status: 204 });
	}
);

/** Removes a member together with everything they have stored. */
export const DELETE = userRoute(
	{
		operation: 'accounts.remove',
		rateLimit: 'write',
		params,
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.accountNotRemoved }
	},
	async ({ event, params: { id } }) => {
		requireOwner(event);
		if (!(await removeMember(id))) throw notFound('account');
		runInBackground('forget_deleted', forgetDeleted);
		return new Response(null, { status: 204 });
	}
);
