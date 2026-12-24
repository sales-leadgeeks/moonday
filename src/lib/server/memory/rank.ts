/** How the memories that fit a message are ordered. */
export type MemoryToRank = {
	id: string;
	importance: number;
	confidence: number;
	createdAt: Date;
	updatedAt: Date;
	lastReferencedAt: Date | null;
};

/** After this long without being used or changed, a memory counts for half as fresh. */
const HALF_LIFE_DAYS = 60;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 1 for a memory that was just made, changed or used, and less the longer nothing happened to it. */
export function freshness(memory: MemoryToRank, now = Date.now()): number {
	const lastTouched = Math.max(
		memory.createdAt.getTime(),
		memory.updatedAt.getTime(),
		memory.lastReferencedAt?.getTime() ?? 0
	);
	return 0.5 ** (Math.max(0, now - lastTouched) / DAY_MS / HALF_LIFE_DAYS);
}

/**
 * How well a memory suits a reply. `relevance` (0 to 1) decides most of it: an important or fresh memory
 * about something else must not push in front.
 */
export function rankMemory(memory: MemoryToRank, relevance: number, now = Date.now()): number {
	return (
		relevance * 0.7 +
		(Math.min(10, Math.max(1, memory.importance)) / 10) * 0.12 +
		freshness(memory, now) * 0.12 +
		Math.min(1, Math.max(0, memory.confidence)) * 0.06
	);
}
