import { forgetDeleted } from '$lib/server/db/client';
import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { decryptBackup, isEncryptedBackup, WrongPassphraseError } from '$lib/server/backup/crypto';
import { BackupFormatError, readBackup, type UserBackup } from '$lib/server/backup/format';
import { restoreBackup } from '$lib/server/db/queries/restore';
import { ApiError, userRoute } from '$lib/server/http';
import { runInBackground } from '$lib/server/background';
import { indexRestoredMemories } from '$lib/server/memory/backfill';
import { MAX_BACKUP_BYTES } from '$lib/types/backup';

async function openBackup(file: unknown, passphrase: string | undefined): Promise<UserBackup> {
	try {
		if (!isEncryptedBackup(file)) return readBackup(file);
		if (!passphrase) {
			throw new ApiError(400, 'PASSPHRASE_REQUIRED', say.refusals.passphraseNeeded);
		}
		return readBackup(JSON.parse(await decryptBackup(file, passphrase)));
	} catch (error) {
		if (error instanceof WrongPassphraseError) {
			throw new ApiError(400, 'WRONG_PASSPHRASE', error.message);
		}
		if (error instanceof BackupFormatError) {
			throw new ApiError(400, `BACKUP_${error.problem.toUpperCase()}`, error.message);
		}
		throw error;
	}
}

/**
 * Restores a backup, or with `preview` says what that would do and changes nothing. Both do the same
 * work in one transaction, so a restore either happens completely or not at all.
 */
export const POST = userRoute(
	{
		operation: 'import.restore',
		rateLimit: 'import',
		maxBodyBytes: MAX_BACKUP_BYTES,
		body: z.object({
			backup: z.record(z.string(), z.unknown()),
			passphrase: z.string().max(1_000).optional(),
			mode: z.enum(['merge', 'replace']),
			preview: z.boolean()
		}),
		failure: {
			code: 'RESTORE_FAILED',
			message: () => say.refusals.backupNotRestored
		}
	},
	async ({ body: { backup, passphrase, mode, preview }, user }) => {
		const report = await restoreBackup(user.id, await openBackup(backup, passphrase), {
			mode,
			preview
		});
		if (!preview) runInBackground('index_memories', indexRestoredMemories);
		if (!preview && mode === 'replace') runInBackground('forget_deleted', forgetDeleted);
		return json(report);
	}
);
