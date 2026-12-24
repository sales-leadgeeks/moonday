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
};

export const MAX_ENTRY_LENGTH = 50_000;
