import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { deleteUser, deleteUserData, summarizeUserData } from '$lib/server/db/queries/user-data';
import { userRoute } from '$lib/server/http';
import { describeExternalServices } from '$lib/server/privacy';
import { DELETABLE, type PrivacyReport } from '$lib/types/privacy';

/** What is stored about the user and which services this installation uses, without any content. */
export const GET = userRoute(
	{
		operation: 'data.summarize',
		failure: { code: 'DATABASE_ERROR', message: 'Your data could not be counted.' }
	},
	async ({ user }) =>
		json({
			...(await summarizeUserData(user.id)),
			services: describeExternalServices()
		} satisfies PrivacyReport)
);

/** Deletes the chosen kinds of data, or everything including the user. */
export const DELETE = userRoute(
	{
		operation: 'data.delete',
		rateLimit: 'write',
		body: z.union([
			z.strictObject({ everything: z.literal(true) }),
			z.strictObject({ kinds: z.array(z.enum(DELETABLE)).min(1).max(DELETABLE.length) })
		]),
		failure: {
			code: 'DELETE_FAILED',
			message: 'Nothing was deleted. Please try again.'
		}
	},
	async ({ user, body }) => {
		if ('everything' in body) {
			await deleteUser(user.id);
			return new Response(null, { status: 204 });
		}
		return json({ removed: await deleteUserData(user.id, [...new Set(body.kinds)]) });
	}
);
