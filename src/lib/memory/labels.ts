import { t } from '$lib/i18n';
import type { MemoryType } from '$lib/types/memory';

/** The kinds of memory in the order they are offered. */
export const MEMORY_TYPE_ORDER = [
	'core_memory',
	'preference',
	'personal_goal',
	'open_thread',
	'project_memory',
	'relationship_context',
	'emotional_pattern',
	'recurring_problem',
	'reflection'
] as const satisfies readonly MemoryType[];

export const memoryTypeLabel = (type: string): string =>
	(t.memoryTypes as Record<string, string>)[type] ?? type;
