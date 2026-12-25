import {
	createMemory,
	getMemoriesByUserId,
	getMemorySimilarities,
	replaceMemoryEmbedding,
	type CreateMemoryInput
} from '../db/queries/memories';
import { embeddingService } from '../ai/embeddings';
import { promiseWithTimeout } from '../ai/timeout';
import { getConfig } from '../config';
import { logInfo, logWarn } from '../logging';
import { MIN_MEMORY_CONFIDENCE } from './extract';
import { DEFAULT_SEMANTIC_RETRIEVAL_TIMEOUT_MS } from './retrieve';
import { isSensitiveContent } from './sensitive';

/** Cosine similarity from which two memories say the same thing. */
const SAME_MEANING_SIMILARITY = 0.9;

export type MemoryRejection =
	'confidence_threshold' | 'sensitive_content' | 'exact_duplicate' | 'semantic_duplicate';

export type SaveMemoryResult =
	| { saved: true; memory: Awaited<ReturnType<typeof createMemory>> }
	/** `known` is the memory that already says it. */
	| { saved: false; reason: MemoryRejection; known?: { id: string; title: string } };

function rejected(
	reason: MemoryRejection,
	known?: { id: string; title: string }
): SaveMemoryResult {
	logInfo('memory.rejected', { operation: 'save', code: reason });
	return {
		saved: false,
		reason,
		...(known ? { known: { id: known.id, title: known.title } } : {})
	};
}

/** The vector for a memory, or `undefined` when local inference is switched off, unavailable or too slow. */
export async function embedMemory(memory: {
	title: string;
	content: string;
}): Promise<number[] | undefined> {
	if (!getConfig().features.vectorSearch) return undefined;
	try {
		return await promiseWithTimeout(
			embeddingService.getEmbedding(`${memory.title}: ${memory.content}`),
			DEFAULT_SEMANTIC_RETRIEVAL_TIMEOUT_MS,
			'Memory embedding generation timed out.'
		);
	} catch {
		logWarn('memory.embedding_unavailable', { operation: 'embed' });
		return undefined;
	}
}

/** Vectors only improve recall, so a failure to store one never undoes the memory itself. */
export async function indexMemory(memoryId: string, embedding: number[] | undefined, asOf?: Date) {
	try {
		await replaceMemoryEmbedding(memoryId, embedding, asOf);
	} catch {
		logWarn('memory.embedding_persist_failed', { operation: 'index' });
	}
}

/** What is being saved for whom, so that the same thing twice at the same moment is still noticed. */
const saving = new Map<string, Promise<unknown>>();

async function oneAtATime<T>(userId: string, work: () => Promise<T>): Promise<T> {
	const before = saving.get(userId);
	const mine = (before ?? Promise.resolve()).catch(() => {}).then(work);
	saving.set(userId, mine);
	try {
		return await mine;
	} finally {
		if (saving.get(userId) === mine) saving.delete(userId);
	}
}

/**
 * The one way a memory is stored. It refuses guesses, sensitive details and anything already known,
 * and says which rule applied so the caller can explain it.
 */
export const saveMemory = (input: CreateMemoryInput): Promise<SaveMemoryResult> =>
	oneAtATime(input.userId, () => saveOne(input));

async function saveOne(input: CreateMemoryInput): Promise<SaveMemoryResult> {
	if (input.confidence < MIN_MEMORY_CONFIDENCE) return rejected('confidence_threshold');
	if (isSensitiveContent(input.content) || isSensitiveContent(input.title)) {
		return rejected('sensitive_content');
	}

	const normalized = input.content.toLowerCase().trim();
	const existing = await getMemoriesByUserId(input.userId);
	const same = existing.find(({ content }) => content.toLowerCase().trim() === normalized);
	if (same) return rejected('exact_duplicate', same);

	const embedding = await embedMemory(input);
	if (embedding) {
		try {
			const [nearest] = await getMemorySimilarities(input.userId, embedding, 1);
			if (nearest && nearest[1] >= SAME_MEANING_SIMILARITY) {
				return rejected(
					'semantic_duplicate',
					existing.find(({ id }) => id === nearest[0])
				);
			}
		} catch {
			logWarn('memory.semantic_duplicate_check_unavailable', { operation: 'save' });
		}
	}

	const memory = await createMemory(input);
	if (embedding) await indexMemory(memory.id, embedding);
	return { saved: true, memory };
}
