export type HitKind = 'conversation' | 'message' | 'memory' | 'entry' | 'checkIn';

/** One place where the words were found. */
export type SearchHit = {
	kind: HitKind;
	id: string;
	/** What it is called: the conversation, the memory, the entry; the feeling of a check-in. May be empty. */
	title: string | null;
	/** The words with a little of what stands around them, and where in it they are. */
	excerpt: string;
	marks: Array<[start: number, end: number]>;
	/** When it was written; for an entry, the day it is about. */
	at: string;
	/** For a message: where it is and who wrote it. */
	conversationId?: string;
	role?: 'user' | 'assistant';
};

/** Where a search goes on: how many times it did, and the last message it looked at, or `null` when it has seen them all. */
export type SearchPlace = { page: number; message: string | null };

export type SearchResults = {
	hits: SearchHit[];
	/** When there may be more, of whatever kind. */
	next: SearchPlace | null;
};

export const MIN_QUERY_LENGTH = 2;
export const MAX_QUERY_LENGTH = 200;
