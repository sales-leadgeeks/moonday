import { dayIn } from '$lib/time/day';
import type { UsedMemory } from '../../types/memory';
import { embeddingService } from '../ai/embeddings';
import { promiseWithTimeout } from '../ai/timeout';
import { getConfig } from '../config';
import {
	getMemoriesByUserId,
	getMemorySimilarities,
	markMemoriesReferenced,
	type StoredMemory
} from '../db/queries/memories';
import { logError, logWarn } from '../logging';
import { matchByWords } from './match';
import { rankMemory } from './rank';
import { mayComeUp } from './sensitive';

export type RetrievedMemory = UsedMemory & { content: string };

/** A cold local embedding model must not block an otherwise usable chat turn. */
export const DEFAULT_SEMANTIC_RETRIEVAL_TIMEOUT_MS = 1_000;
/**
 * A memory whose words fit far worse than the best one's is there by accident. One telling word is always
 * enough, because a message can be about two things.
 */
const SHARE_OF_BEST = 0.8;

/** How close each memory is in meaning, or nothing when the model is not available. */
async function similarities(userId: string, text: string): Promise<Map<string, number>> {
	if (!getConfig().features.vectorSearch) return new Map();
	try {
		const embedding = await promiseWithTimeout(
			embeddingService.getEmbedding(text, { wait: false }),
			DEFAULT_SEMANTIC_RETRIEVAL_TIMEOUT_MS,
			'Semantic memory retrieval timed out.'
		);
		return await getMemorySimilarities(userId, embedding, 20);
	} catch {
		logWarn('memory.semantic_retrieval_unavailable', { operation: 'retrieve' });
		return new Map();
	}
}

type Match = StoredMemory & { words: string[] };

/** The memories that fit a text, best first. */
function rank(
	text: string,
	candidates: StoredMemory[],
	closeness: Map<string, number>,
	threshold: number
): Match[] {
	const matches = matchByWords(text, candidates);
	// "Not relevant here" halves how well a memory fits, each time. So does being done, once.
	const willingness = (memory: StoredMemory) =>
		0.5 ** (memory.notRelevantCount + (memory.completedAt ? 1 : 0));
	const bestWeight = Math.max(
		0,
		...[...matches].map(([memory, { weight }]) => weight * willingness(memory))
	);
	const enoughWeight = Math.max(threshold, Math.min(1, bestWeight) * SHARE_OF_BEST);

	const fitting = candidates.flatMap((memory) => {
		const similarity = closeness.get(memory.id) ?? 0;
		const { weight = 0, words = [] } = matches.get(memory) ?? {};
		if (similarity < threshold && weight < enoughWeight) return [];
		// Agreement of the two counts for a little more than either alone.
		const fit = Math.max(similarity, weight) + 0.15 * Math.min(similarity, weight);
		return [{ memory, words, fit: fit * willingness(memory) }];
	});
	// What the user said was not relevant comes up when nothing else fits.
	const welcome = fitting.filter(({ fit }) => fit >= threshold);
	const chosen = welcome.length > 0 ? welcome : fitting;
	const best = Math.max(...chosen.map(({ fit }) => fit));
	return chosen
		.map((item) => ({ ...item, score: rankMemory(item.memory, item.fit / best) }))
		.sort((a, b) => b.score - a.score)
		.map(({ memory, words }) => ({ ...memory, words }));
}

/**
 * The memories that fit a text, best first. Meaning and words are used together: the model finds a
 * paraphrase, words find a name, and words are all there is when the model is not available. Sensitive
 * memories are never among them; those need the user to bring them up on the memories page.
 */
export async function findRelevantMemories(
	userId: string,
	text: string,
	{ limit = 3, threshold = 0.5 }: { limit?: number; threshold?: number } = {}
): Promise<Match[]> {
	const [all, closeness] = await Promise.all([
		getMemoriesByUserId(userId),
		similarities(userId, text)
	]);
	let candidates = all.filter((memory) => !memory.isSensitive);
	for (;;) {
		const found = rank(text, candidates, closeness, threshold).slice(0, limit);
		// Only those are read as a whole. One that must not come up must not outshine the others either.
		const barred = new Set(found.filter((memory) => !mayComeUp(memory)).map(({ id }) => id));
		if (barred.size === 0) return found;
		candidates = candidates.filter(({ id }) => !barred.has(id));
	}
}

/** The memories for a reply. They count as used. A failure means a reply without memories. */
export async function retrieveRelevantMemories(
	userId: string,
	text: string,
	limit = 3,
	threshold = 0.5,
	timeZone = 'UTC'
): Promise<RetrievedMemory[]> {
	try {
		const found = await findRelevantMemories(userId, text, { limit, threshold });
		await markMemoriesReferenced(found.map(({ id }) => id));
		return found.map(({ id, title, content, type, words, completedAt }) => ({
			id,
			title,
			content: completedAt ? `${content} (done since ${dayIn(timeZone, completedAt)})` : content,
			type,
			words
		}));
	} catch (error) {
		logError('memory.retrieval_failed', error, { operation: 'retrieve' });
		return [];
	}
}
