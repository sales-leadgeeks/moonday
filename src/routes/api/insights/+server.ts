import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, timeZoneSchema, userRoute } from '$lib/server/http';
import { dismissPattern, restorePattern } from '$lib/server/db/queries/patterns';
import { loadPatterns } from '$lib/server/insights/load';

const failure = { code: 'INSIGHTS_UNAVAILABLE', message: () => say.refusals.patternsUnavailable };

export const GET = userRoute(
	{
		operation: 'insights.list',
		query: z.object({ timeZone: timeZoneSchema }),
		failure
	},
	async ({ user, query: { timeZone } }) => json(await loadPatterns(user.id, timeZone))
);

/** "That is not me." The pattern is not shown again. */
export const POST = userRoute(
	{
		operation: 'insights.dismiss',
		rateLimit: 'write',
		body: z.object({
			pattern: z
				.string()
				.max(200)
				.regex(/^(?:weekday|daypart|topic):[\p{L}\p{N}']+:(?:lighter|heavier)$/u)
		}),
		failure
	},
	async ({ user, body }) => {
		const { id } = await dismissPattern(user.id, body.pattern);
		return json({ id }, { status: 201 });
	}
);

export const DELETE = userRoute(
	{ operation: 'insights.restore', rateLimit: 'write', body: z.object({ id: z.uuid() }), failure },
	async ({ user, body }) => {
		if (!(await restorePattern(user.id, body.id))) throw notFound('pattern');
		return json({ success: true });
	}
);
