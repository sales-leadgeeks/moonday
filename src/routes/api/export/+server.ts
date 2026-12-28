import { say } from '$lib/server/messages';
import type { RequestEvent } from '@sveltejs/kit';
import { z } from 'zod';
import { existingUser } from '$lib/server/auth/current-user';
import { ApiError, apiRoute } from '$lib/server/http';
import { encryptBackup } from '$lib/server/backup/crypto';
import type { UserBackup } from '$lib/server/backup/format';
import { renderExportMarkdown } from '$lib/server/backup/markdown';
import { collectUserExport } from '$lib/server/db/queries/export';
import { logWarn } from '$lib/server/logging';
import { isSameOriginFetch } from '$lib/server/security/same-origin';
import { MAX_BACKUP_BYTES, MIN_PASSPHRASE_LENGTH } from '$lib/types/backup';

/**
 * Downloads of everything the user owns.
 *
 * - `GET ?format=json|markdown`: readable. The JSON file is also a complete backup.
 * - `POST { passphrase }`: the same backup, encrypted. A passphrase never belongs in an address.
 *
 * The body never includes embeddings, provider logs or any configuration value; `collectUserExport`
 * has the list of columns.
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

const failure = { code: 'EXPORT_FAILED', message: () => say.refusals.exportFailed };

async function collect(event: RequestEvent): Promise<UserBackup> {
	// Reading never creates a user: an empty installation has nothing to export.
	const user = await existingUser(event);
	if (!user) throw new ApiError(404, 'NOTHING_TO_EXPORT', say.refusals.nothingToExport);

	const data = await collectUserExport(user.id);
	if (data.undecryptableRows > 0) {
		// Count only: never row ids or content.
		logWarn('export.undecryptable_rows', { route: '/api/export', count: data.undecryptableRows });
	}
	return data;
}

function download(body: string, contentType: string, filename: string): Response {
	return new Response(body, {
		headers: {
			'Content-Type': contentType,
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff'
		}
	});
}

const dayOf = (data: UserBackup) => data.exportedAt.slice(0, 10); // YYYY-MM-DD (UTC)

export const GET = apiRoute(
	{ operation: 'export.download', rateLimit: 'export', query: querySchema, failure },
	async ({ event, query: { format } }) => {
		// The hook refuses other sites already; a download of everything is worth a second lock.
		if (!isSameOriginFetch(event.request.headers)) {
			throw new ApiError(403, 'CROSS_SITE_REQUEST', say.refusals.crossSite);
		}
		const data = await collect(event);
		const { contentType, extension } = FORMATS[format];
		// JSON without line breaks, which would make it a fifth larger: the file has to fit through a restore. One that does not is
		// still all there is to take along, so it is handed out and says so.
		const body = format === 'json' ? JSON.stringify(data) : renderExportMarkdown(data);
		const isTooLarge = format === 'json' && Buffer.byteLength(body) > MAX_BACKUP_BYTES;
		const name = `moonday-export-${dayOf(data)}${isTooLarge ? '-too-large-to-restore' : ''}`;
		return download(body, contentType, `${name}.${extension}`);
	}
);

export const POST = apiRoute(
	{
		operation: 'export.encrypted',
		onlyReads: true,
		rateLimit: 'export',
		body: z.object({
			passphrase: z
				.string()
				.min(MIN_PASSPHRASE_LENGTH, {
					error: () => say.refusals.passphraseTooShort(MIN_PASSPHRASE_LENGTH)
				})
				.max(1_000)
		}),
		failure
	},
	async ({ event, body: { passphrase } }) => {
		const data = await collect(event);
		const encrypted = JSON.stringify(await encryptBackup(JSON.stringify(data), passphrase));
		// A file that no restore takes would be found out about when it is needed.
		if (encrypted.length > MAX_BACKUP_BYTES) {
			throw new ApiError(413, 'BACKUP_TOO_LARGE', say.refusals.backupTooLargeToEncrypt);
		}
		return download(encrypted, 'application/json', `moonday-backup-${dayOf(data)}.encrypted.json`);
	}
);
