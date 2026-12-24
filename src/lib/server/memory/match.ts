import { meaningfulWords, subjectOf } from '../../text/words';

export type WordMatch = {
	/** 0 is nothing in common, 1 is one word that no other memory has. Several words add up beyond that. */
	weight: number;
	/** The words of the message that brought the memory up, as the user wrote them. */
	words: string[];
};

/**
 * Compares a message with memories by their words. A word counts for as much as it tells memories apart:
 * "Lena" points at one memory, "work" at many.
 */
export function matchByWords<T extends { title: string; content: string }>(
	message: string,
	memories: readonly T[]
): Map<T, WordMatch> {
	const asked = new Map<string, string>();
	for (const { key, written } of meaningfulWords(message)) {
		if (!asked.has(key)) asked.set(key, written);
	}
	const matches = new Map<T, WordMatch>();
	if (asked.size === 0) return matches;

	const subjects = memories.map((memory) => subjectOf(`${memory.title} ${memory.content}`));
	const mentions = new Map<string, number>();
	for (const subject of subjects) {
		for (const key of subject) {
			if (asked.has(key)) mentions.set(key, (mentions.get(key) ?? 0) + 1);
		}
	}
	const rarest = Math.log(1 + memories.length);
	for (const [index, memory] of memories.entries()) {
		const shared = [...asked.keys()].filter((key) => subjects[index].has(key));
		if (shared.length === 0) continue;
		const weight = shared.reduce(
			(sum, key) => sum + Math.log(1 + memories.length / mentions.get(key)!) / rarest,
			0
		);
		matches.set(memory, {
			weight,
			words: shared.map((key) => asked.get(key)!)
		});
	}
	return matches;
}
