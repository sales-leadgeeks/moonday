import { eq } from 'drizzle-orm';
import { db } from '../db';
import { conversations, dailyReflections, memories, moodLogs } from '../db/schema';
import {
	createMemory,
	getMemoriesByUserId,
	replaceMemoryEmbedding,
	searchMemories,
	type CreateMemoryInput
} from '../db/queries/memories';
import { embeddingService } from '../ai/embeddings';
import { promiseWithTimeout } from '../ai/timeout';
import { logInfo, logWarn } from '../logging';
import { isSensitiveContent } from './extract';
import { DEFAULT_SEMANTIC_RETRIEVAL_TIMEOUT_MS } from './retrieve';

/** Below this the extractor was guessing, and a guess must not become something MOONDAY "knows". */
export const MIN_MEMORY_CONFIDENCE = 0.7;
/** Cosine similarity from which two memories say the same thing. */
const SAME_MEANING_SIMILARITY = 0.9;

export type MemoryRejection =
	'confidence_threshold' | 'sensitive_content' | 'exact_duplicate' | 'semantic_duplicate';

export type SaveMemoryResult =
	| { saved: true; memory: Awaited<ReturnType<typeof createMemory>> }
	| { saved: false; reason: MemoryRejection };

function rejected(reason: MemoryRejection): SaveMemoryResult {
	logInfo('memory.rejected', { operation: 'save', code: reason });
	return { saved: false, reason };
}

/** The vector for a memory, or `undefined` when local inference is unavailable or too slow. */
export async function embedMemory(memory: {
	title: string;
	content: string;
}): Promise<number[] | undefined> {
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
export async function indexMemory(memoryId: string, embedding: number[] | undefined) {
	try {
		await replaceMemoryEmbedding(memoryId, embedding);
	} catch {
		logWarn('memory.embedding_persist_failed', { operation: 'index' });
	}
}

/**
 * The one way a memory is stored. It refuses guesses, sensitive details and anything already known,
 * and says which rule applied so the caller can explain it.
 */
export async function saveMemory(input: CreateMemoryInput): Promise<SaveMemoryResult> {
	if (input.confidence < MIN_MEMORY_CONFIDENCE) return rejected('confidence_threshold');
	if (isSensitiveContent(input.content) || isSensitiveContent(input.title)) {
		return rejected('sensitive_content');
	}

	const normalized = input.content.toLowerCase().trim();
	const existing = await getMemoriesByUserId(input.userId);
	if (existing.some((memory) => memory.content.toLowerCase().trim() === normalized)) {
		return rejected('exact_duplicate');
	}

	const embedding = await embedMemory(input);
	if (embedding) {
		try {
			const [nearest] = await searchMemories(input.userId, embedding, 1);
			if (nearest && nearest.similarity >= SAME_MEANING_SIMILARITY) {
				return rejected('semantic_duplicate');
			}
		} catch {
			logWarn('memory.semantic_duplicate_check_unavailable', { operation: 'save' });
		}
	}

	const memory = await createMemory(input);
	if (embedding) await indexMemory(memory.id, embedding);
	return { saved: true, memory };
}

/** Deletes the user's conversations, moods, memories and reflections. */
export async function clearAllLocalData(userId: string): Promise<void> {
	await db.transaction(async (tx) => {
		await tx.delete(dailyReflections).where(eq(dailyReflections.userId, userId));
		await tx.delete(moodLogs).where(eq(moodLogs.userId, userId));
		// Embeddings go with their memories, messages and feedback with their conversations.
		await tx.delete(memories).where(eq(memories.userId, userId));
		await tx.delete(conversations).where(eq(conversations.userId, userId));
	});
}
