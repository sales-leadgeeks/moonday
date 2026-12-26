import type { DataSection } from './backup';

/** What can be deleted on its own. Reflections are one thing to a person, two tables to the database. */
export const DELETABLE = [
	'conversations',
	'memories',
	'moodLogs',
	'reflections',
	'journalEntries',
	'characters',
	'profile'
] as const;
export type Deletable = (typeof DELETABLE)[number];

export type StoredCount = {
	count: number;
	/** When the oldest one was made. */
	since: string | null;
};

/** The services this installation is set up to use. No keys, no addresses. */
export type ExternalServices = {
	/** Nothing at all is sent outside the user's own machine and network. */
	localOnly: boolean;
	/** The local model, when it is the usual one: then only the user can send a message elsewhere. */
	staysWith: string | null;
	/** Otherwise they share the work, so any of them can receive a message. The usual one comes first. */
	ai: string[];
	/** The ones that can look at a photo or a video; nothing of that kind goes to the others. */
	images: string[];
	videos: string[];
	webSearch: string[];
	transcription: string | null;
	/** Where Kokoro makes a voice from the replies, unless that is this machine. */
	voiceElsewhere: string | null;
};

export type PrivacyReport = {
	stored: Record<DataSection, StoredCount>;
	/** Whether the profile holds anything, preferences included. */
	hasProfile: boolean;
	services: ExternalServices;
};
