import type { StoredMemory } from '../db/queries/memories';

/**
 * The memory somebody forgot last, for as long as "Undo" is offered. Only in this process, and only for a moment: it is
 * gone from the database, and writing it anew from the browser would lose its date and could be refused as a duplicate.
 */
const KEPT_MS = 30_000;
const forgotten = new Map<string, { memory: StoredMemory; timer: ReturnType<typeof setTimeout> }>();

export function rememberForgotten(userId: string, memory: StoredMemory): void {
	clearTimeout(forgotten.get(userId)?.timer);
	const timer = setTimeout(() => forgotten.delete(userId), KEPT_MS);
	timer.unref?.();
	forgotten.set(userId, { memory, timer });
}

/** Whoever deletes everything wants no way back. */
export function dropForgotten(userId: string): void {
	clearTimeout(forgotten.get(userId)?.timer);
	forgotten.delete(userId);
}

/** Hands it over once, to the one who had it. */
export function takeForgotten(userId: string, id: string): StoredMemory | null {
	const last = forgotten.get(userId);
	if (last?.memory.id !== id) return null;
	clearTimeout(last.timer);
	forgotten.delete(userId);
	return last.memory;
}
