import { apiJson, apiRequest } from '$lib/api/client';
import {
	DATA_SECTIONS,
	MAX_BACKUP_BYTES,
	type DataSection,
	type RestoreMode,
	type RestoreReport
} from '$lib/types/backup';

export const SECTION_LABELS: Record<DataSection, string> = {
	conversations: 'Conversations',
	messages: 'Messages',
	memories: 'Memories',
	moodLogs: 'Check-ins',
	dailyReflections: 'Daily reflections',
	weeklyReflections: 'Weekly reflections',
	dismissedPatterns: 'Dismissed patterns',
	journalEntries: 'Journal entries',
	characters: 'Your characters'
};

const COUNTED: Record<DataSection, [one: string, many: string]> = {
	conversations: ['conversation', 'conversations'],
	messages: ['message', 'messages'],
	memories: ['memory', 'memories'],
	moodLogs: ['check-in', 'check-ins'],
	dailyReflections: ['daily reflection', 'daily reflections'],
	weeklyReflections: ['weekly reflection', 'weekly reflections'],
	dismissedPatterns: ['dismissed pattern', 'dismissed patterns'],
	journalEntries: ['journal entry', 'journal entries'],
	characters: ['character', 'characters']
};

/** For example "1 conversation, 12 messages"; empty when there is nothing to name. */
export function describeCounts(counts: Partial<Record<DataSection, number>>): string {
	return DATA_SECTIONS.filter((section) => counts[section])
		.map((section) => `${counts[section]} ${COUNTED[section][counts[section] === 1 ? 0 : 1]}`)
		.join(', ');
}

export type BackupFile = { name: string; content: Record<string, unknown>; encrypted: boolean };

/** Reads a file the user chose. Only the server decides whether it is a valid backup. */
export async function openBackupFile(file: File): Promise<BackupFile> {
	if (file.size > MAX_BACKUP_BYTES) throw new Error('This file is too large to be restored here.');
	let content: unknown;
	try {
		content = JSON.parse(await file.text());
	} catch {
		content = null;
	}
	if (typeof content !== 'object' || content === null || Array.isArray(content)) {
		throw new Error(
			'This file is not a MOONDAY backup. Choose the JSON file, not the Markdown one.'
		);
	}
	const app = (content as { app?: { kind?: unknown } }).app;
	return {
		name: file.name,
		content: content as Record<string, unknown>,
		encrypted: app?.kind === 'encrypted-backup'
	};
}

export function restoreBackup(
	file: BackupFile,
	options: { mode: RestoreMode; preview: boolean; passphrase: string }
): Promise<RestoreReport> {
	const { mode, preview, passphrase } = options;
	return apiJson<RestoreReport>('/api/import', {
		method: 'POST',
		body: { backup: file.content, mode, preview, ...(file.encrypted ? { passphrase } : {}) }
	});
}

/** The passphrase goes in the request body, so this cannot be an ordinary download link. */
export async function downloadEncryptedBackup(passphrase: string): Promise<void> {
	const response = await apiRequest('/api/export', { method: 'POST', body: { passphrase } });
	const disposition = response.headers.get('Content-Disposition') ?? '';
	const link = document.createElement('a');
	link.href = URL.createObjectURL(await response.blob());
	link.download = /filename="([^"]+)"/.exec(disposition)?.[1] ?? 'moonday-backup.encrypted.json';
	link.click();
	// The browser has taken the content over once the click has been handled.
	setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
