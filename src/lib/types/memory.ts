/** As much as the editor and the API take. */
export const MAX_MEMORY_LENGTH = 5_000;

/** What a memory can be about. Shared by the extractor, the API and the Memories page. */
export const MEMORY_TYPES = [
	'core_memory',
	'preference',
	'emotional_pattern',
	'project_memory',
	'relationship_context',
	'personal_goal',
	/** Something near that the user would like to be asked about, such as an exam on Friday. */
	'open_thread',
	'recurring_problem',
	'reflection'
] as const;

export type MemoryType = (typeof MEMORY_TYPES)[number];

/** What goes on until the user says it is done: goals, projects and open threads. */
export const ONGOING_TYPES = ['personal_goal', 'project_memory', 'open_thread'] as const;
export const isOngoingType = (type: string) => (ONGOING_TYPES as readonly string[]).includes(type);

/** Something MOONDAY would like to remember. Nothing happens to it until the user agrees. */
export type MemorySuggestion = {
	type: MemoryType;
	title: string;
	content: string;
	importance: number; // 1 to 10
	confidence: number; // 0.0 to 1.0
	/** What MOONDAY already remembers and this would take the place of, as it stands now. */
	replaces?: { id: string; title: string; content: string };
};

/** A memory a reply was given, and why. */
export type UsedMemory = {
	id: string;
	title: string;
	type: string;
	/** The words of the message that brought it up. Empty when only the meaning is close. */
	words: string[];
};
