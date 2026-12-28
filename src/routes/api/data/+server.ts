import { dropForgotten } from '$lib/server/memory/undo';
import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { forgetDevice } from '$lib/server/auth/device';
import { endSession, startSession } from '$lib/server/auth/sessions';
import { runInBackground } from '$lib/server/background';
import { forgetDeleted, isDiskFull } from '$lib/server/db/client';
import { deleteUser, deleteUserData, summarizeUserData } from '$lib/server/db/queries/user-data';
import { ApiError, userRoute } from '$lib/server/http';
import { describeExternalServices } from '$lib/server/privacy';
import { DELETABLE, type PrivacyReport } from '$lib/types/privacy';

/** What is stored about the user and which services this installation uses, without any content. */
export const GET = userRoute(
	{
		operation: 'data.summarize',
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.dataNotCounted }
	},
	async ({ user }) =>
		json({
			...(await summarizeUserData(user.id)),
			services: await describeExternalServices()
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
			message: () => say.refusals.nothingDeleted
		}
	},
	async ({ event, user, body }) => {
		// Deleting makes room in the end, but all of it goes through the log of the database first.
		if (isDiskFull()) throw new ApiError(507, 'DISK_FULL', say.refusals.diskFullToDelete);
		dropForgotten(user.id);
		if ('everything' in body) {
			const successor = await deleteUser(user.id);
			runInBackground('forget_deleted', forgetDeleted);
			if (!successor) forgetDevice(event);
			if (event.locals.session) {
				await (successor ? startSession(event, successor.id) : endSession(event));
			}
			return new Response(null, { status: 204 });
		}
		const removed = await deleteUserData(user.id, [...new Set(body.kinds)]);
		runInBackground('forget_deleted', forgetDeleted);
		return json({ removed });
	}
);
