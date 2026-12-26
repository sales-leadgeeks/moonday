/** What a person would call their data. The server counts, restores and removes it section by section. */
export const DATA_SECTIONS = [
	'conversations',
	'messages',
	'memories',
	'moodLogs',
	'dailyReflections',
	'weeklyReflections',
	'dismissedPatterns',
	'journalEntries',
	'characters'
] as const;
export type DataSection = (typeof DATA_SECTIONS)[number];

/**
 * - `merge` only adds: whatever the user has now stays exactly as it is.
 * - `replace` first removes the user's data, so the result is the backup and nothing else.
 */
export type RestoreMode = 'merge' | 'replace';

export type RestoreCounts = {
	inBackup: number;
	added: number;
	/** In the backup, and here already with the same words. */
	kept: number;
	/** In the backup, but gone from here or changed since. Adding leaves it as it is; only replacing brings it back. */
	different: number;
	/** The user's current data that `replace` removes. */
	removed: number;
};

/** What about the user themselves a restore changes. */
export const PROFILE_PARTS = [
	'name',
	'bio',
	'occupation',
	'communicationStyle',
	'preferences'
] as const;
export type ProfilePart = (typeof PROFILE_PARTS)[number];

export type RestoreReport = {
	profile: ProfilePart[];
	/** The number to call in an emergency, if it changes; empty when it is taken away. */
	emergencyNumber: string | null;
	sections: Record<DataSection, RestoreCounts>;
	/** Values that were already unreadable when the backup was made. */
	unreadable: number;
};

/** The file can be guessed at offline and forever, so this is longer than for a login. */
export const MIN_PASSPHRASE_LENGTH = 12;
/** About 100,000 messages in an encrypted file. `BODY_SIZE_LIMIT` in `server.mjs` has to let it through. */
export const MAX_BACKUP_BYTES = 128 * 1024 * 1024;
