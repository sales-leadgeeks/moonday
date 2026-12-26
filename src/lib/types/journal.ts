import type { Support } from '$lib/safety/card';

/** What a journal entry came from: free writing, or one of the guided reflections. */
export const ENTRY_KINDS = [
	'free',
	'feeling',
	'reframe',
	'conversation',
	'gratitude',
	'evening'
] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];

export type JournalEntry = {
	id: string;
	kind: EntryKind;
	/** The user's calendar day, `YYYY-MM-DD`. */
	day: string;
	title: string | null;
	content: string;
	/** Still being written; saved so that nothing is lost. */
	isDraft: boolean;
	moodLogId: string | null;
	conversationId: string | null;
	createdAt: string;
	updatedAt: string;
	/** What it points at, as far as that still exists. */
	mood: { label: string; score: number; at: string } | null;
	conversation: { id: string; title: string | null } | null;
};

/** A check-in as the server has it. */
export type CheckIn = {
	id: string;
	moodLabel: string;
	/** From -5 to 5. */
	moodScore: number;
	energyLevel: number | null;
	stressLevel: number | null;
	note: string | null;
	createdAt: string;
};

export type DailyReflection = {
	id: string;
	date: string;
	moodSummary: string | null;
	emotionalSummary: string | null;
	importantEvents: string | null;
	suggestedFocus: string | null;
};

/** Everything that belongs to one day. */
export type JournalDay = {
	day: string;
	checkIns: CheckIn[];
	entries: JournalEntry[];
	/** Conversations the user wrote in on that day, and the first message they wrote. */
	conversations: Array<{ id: string; title: string | null; messageId: string; count: number }>;
	/** One of them stays with the model on this machine, and so does a reflection on the day. */
	isKeptLocal: boolean;
	reflection: DailyReflection | null;
	/** The card for what was written there within the last day, if that was about danger. */
	support: Support | null;
};

/** One day of the calendar. Days without anything are left out. */
export type CalendarDay = {
	day: string;
	/** The average of the check-ins, and the feeling named most. */
	mood: number | null;
	feeling: string | null;
	checkIns: number;
	entries: number;
	talked: boolean;
	reflected: boolean;
};

/** The error code when an entry was changed on another device or in another tab. */
export const ENTRY_CHANGED_CODE = 'ENTRY_CHANGED';
export const MAX_ENTRY_LENGTH = 50_000;
