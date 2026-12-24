import type { MemoryType } from '$lib/types/memory';

/** What each kind of memory is called, in the order they are offered. */
export const MEMORY_TYPE_LABELS: ReadonlyArray<{ value: MemoryType; label: string }> = [
	{ value: 'core_memory', label: 'Core memory' },
	{ value: 'preference', label: 'Preference' },
	{ value: 'personal_goal', label: 'Personal goal' },
	{ value: 'open_thread', label: 'Open thread' },
	{ value: 'project_memory', label: 'Project' },
	{ value: 'relationship_context', label: 'Relationship' },
	{ value: 'emotional_pattern', label: 'Emotional pattern' },
	{ value: 'recurring_problem', label: 'Recurring problem' },
	{ value: 'reflection', label: 'Reflection' }
];

export const memoryTypeLabel = (type: string) =>
	MEMORY_TYPE_LABELS.find(({ value }) => value === type)?.label ?? type;
