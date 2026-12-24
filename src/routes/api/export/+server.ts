import { z } from 'zod';
import { existingUser } from '$lib/server/auth/current-user';
import { ApiError, apiRoute } from '$lib/server/http';
import { collectUserExport } from '$lib/server/db/queries/export';
import { renderExportMarkdown } from '$lib/server/export/markdown';
import { isSameOriginFetch } from '$lib/server/security/same-origin';
import { logWarn } from '$lib/server/logging';

/**
 * GET /api/export?format=json|markdown — read-only download of the user's data.
 *
 * The global hook already restricts every request to loopback clients and an allow-listed Host
 * header (DNS rebinding). This route adds a `Sec-Fetch-Site` check so a cross-site page cannot
 * trigger the download. The body never includes embeddings, provider logs, feedback, or any
 * configuration value; see `collectUserExport` for the column allow-list.
 */

const FORMATS = {
	json: { contentType: 'application/json', extension: 'json' },
	markdown: { contentType: 'text/markdown; charset=utf-8', extension: 'md' }
} as const;

const querySchema = z.object({
	format: z
		.enum(['json', 'markdown', ''])
		.default('json')
		.transform((format) => format || 'json')
});

export const GET = apiRoute(
	{
		operation: 'export.download',
		rateLimit: 'export',
		query: querySchema,
		failure: { code: 'EXPORT_FAILED', message: 'The export could not be created.' }
	},
	async ({ event, query: { format } }) => {
		if (!isSameOriginFetch(event.request.headers)) {
			throw new ApiError(403, 'CROSS_SITE_REQUEST', 'Cross-site requests are not allowed.');
		}

		// Reading never creates a user: an empty installation has nothing to export.
		const user = await existingUser();
		if (!user) throw new ApiError(404, 'NOTHING_TO_EXPORT', 'There is no data to export yet.');

		const data = await collectUserExport(user.id);
		if (data.undecryptableRows > 0) {
			// Count only: never row ids or content.
			logWarn('export.undecryptable_rows', { route: '/api/export', count: data.undecryptableRows });
		}
		const body = format === 'json' ? JSON.stringify(data, null, 2) : renderExportMarkdown(data);
		const { contentType, extension } = FORMATS[format];
		const date = data.exportedAt.slice(0, 10); // YYYY-MM-DD (UTC)

		return new Response(body, {
			headers: {
				'Content-Type': contentType,
				'Content-Disposition': `attachment; filename="moonday-export-${date}.${extension}"`,
				'Cache-Control': 'no-store',
				'X-Content-Type-Options': 'nosniff'
			}
		});
	}
);
