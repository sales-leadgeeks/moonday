import { getConfig } from '../config';
import { isNull, eq } from 'drizzle-orm';
import { embeddingService } from '../ai/embeddings';
import { db } from '../db';
import { memories, memoryEmbeddings } from '../db/schema';
import { logWarn } from '../logging';

export type MemoryEmbeddingBackfillResult = Readonly<{
	scanned: number;
	embedded: number;
	failed: number;
}>;

/**
 * Adds missing vector rows for metadata-only memories. This only runs when asked for, by the
 * maintenance command or after a restore; ordinary chat never performs unbounded
 * embedding work or changes a user's stored memories in the background.
 */
export async function backfillMissingMemoryEmbeddings(
	limit = 100
): Promise<MemoryEmbeddingBackfillResult> {
	if (!Number.isSafeInteger(limit) || limit < 1) {
		throw new RangeError('Backfill limit must be an integer greater than zero.');
	}

	const missing = await db
		.select({
			memoryId: memories.id,
			title: memories.title,
			content: memories.content
		})
		.from(memories)
		.leftJoin(memoryEmbeddings, eq(memories.id, memoryEmbeddings.memoryId))
		.where(isNull(memoryEmbeddings.id))
		.limit(limit);

	let embedded = 0;
	let failed = 0;
	for (const memory of missing) {
		try {
			const embedding = await embeddingService.getEmbedding(`${memory.title}: ${memory.content}`);
			await db.insert(memoryEmbeddings).values({ memoryId: memory.memoryId, embedding });
			embedded += 1;
		} catch {
			failed += 1;
			logWarn('memory.embedding_backfill_failed', { operation: 'backfill' });
		}
	}

	return { scanned: missing.length, embedded, failed };
}

/**
 * Indexes memories that came in all at once, after the user asked for that. One attempt decides whether
 * local inference works at all; without it, recall is lexical and nothing else is lost.
 */
export async function indexRestoredMemories(): Promise<void> {
	// Without that search nobody needs the vectors, nor the model that would be fetched for them.
	if (!getConfig().features.vectorSearch) return;
	try {
		let { embedded } = await backfillMissingMemoryEmbeddings(1);
		while (embedded > 0) ({ embedded } = await backfillMissingMemoryEmbeddings(100));
	} catch {
		logWarn('memory.index_after_restore_failed', { operation: 'backfill' });
	}
}
