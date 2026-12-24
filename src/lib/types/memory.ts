/** What a memory can be about. Shared by the extractor, the API and the Memories page. */
export const MEMORY_TYPES = [
	'core_memory',
	'preference',
	'emotional_pattern',
	'project_memory',
	'relationship_context',
	'personal_goal',
	'recurring_problem',
	'reflection'
] as const;

export type MemoryType = (typeof MEMORY_TYPES)[number];
