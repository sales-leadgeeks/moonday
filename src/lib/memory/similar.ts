import { overlap, subjectOf } from '$lib/text/words';

/** From this much overlap two memories say nearly the same, and the user is asked which one to keep. */
const NEARLY_THE_SAME = 0.6;
/** A word that this many memories share says nothing about two of them being alike. */
const COMMON_WORD = 50;

export type SimilarPair<T> = { key: string; first: T; second: T };

/** One key for a pair, whichever way round it is. IDs only. */
export const pairKey = (a: string, b: string) => [a, b].sort().join(':');

/**
 * Pairs of memories that say nearly the same, newest first. Only memories with a word in common are
 * compared, so a library of thousands takes a moment and not a minute.
 */
export function findSimilarPairs<T extends { id: string; title: string; content: string }>(
	memories: readonly T[],
	kept: ReadonlySet<string> = new Set()
): SimilarPair<T>[] {
	const subjects = memories.map(({ title, content }) => ({
		all: subjectOf(`${title} ${content}`),
		content: subjectOf(content),
		numbers: (content.match(/\d+/g) ?? []).join()
	}));
	const mentions = new Map<string, number[]>();
	subjects.forEach(({ all }, index) => {
		for (const word of all) {
			const indexes = mentions.get(word);
			if (indexes) indexes.push(index);
			else mentions.set(word, [index]);
		}
	});

	const pairs: SimilarPair<T>[] = [];
	const seen = new Set<string>();
	for (const [index, first] of memories.entries()) {
		const neighbours = [...subjects[index].all]
			.map((word) => mentions.get(word)!)
			.filter((indexes) => indexes.length <= COMMON_WORD)
			.flat();
		for (const other of neighbours) {
			if (other <= index) continue;
			const second = memories[other];
			const key = pairKey(first.id, second.id);
			if (seen.has(key) || kept.has(key)) continue;
			seen.add(key);
			const [a, b] = [subjects[index], subjects[other]];
			// "Saves 5000" and "Saves 8000" are two facts, however alike they look.
			if (a.numbers !== b.numbers) continue;
			const likeness = Math.max(overlap(a.all, b.all), overlap(a.content, b.content));
			if (a.content.size > 1 && b.content.size > 1 && likeness >= NEARLY_THE_SAME) {
				pairs.push({ key, first, second });
			}
		}
	}
	return pairs;
}
