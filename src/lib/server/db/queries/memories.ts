import { db } from '../client';
import { memories, memoryEmbeddings } from '../schema';
import { and, eq, desc, inArray, sql } from 'drizzle-orm';
import type { MemoryType } from '../../../types/memory';

export interface CreateMemoryInput {
	userId: string;
	type: MemoryType;
	title: string;
	content: string;
	importance: number; // 1 to 10
	confidence: number; // 0.0 to 1.0
	sourceConversationId?: string | null;
	sourceMessageId?: string | null;
	isSensitive?: boolean;
}

export interface UpdateMemoryInput {
	type?: MemoryType;
	title?: string;
	content?: string;
	importance?: number;
	confidence?: number;
	lastReferencedAt?: Date | null;
	isSensitive?: boolean;
}

const owned = (userId: string, id: string) => and(eq(memories.id, id), eq(memories.userId, userId));

export async function createMemory(input: CreateMemoryInput) {
	const [result] = await db
		.insert(memories)
		.values({
			userId: input.userId,
			type: input.type,
			title: input.title,
			content: input.content,
			importance: input.importance,
			confidence: input.confidence,
			sourceConversationId: input.sourceConversationId,
			sourceMessageId: input.sourceMessageId,
			isSensitive: input.isSensitive ?? false
		})
		.returning();
	return result;
}

/**
 * Replaces a memory's vector. Without one, any old vector is dropped: it describes text that is no
 * longer there, and lexical retrieval still finds the memory.
 */
export async function replaceMemoryEmbedding(memoryId: string, embedding: number[] | undefined) {
	await db.transaction(async (tx) => {
		await tx.delete(memoryEmbeddings).where(eq(memoryEmbeddings.memoryId, memoryId));
		if (embedding) await tx.insert(memoryEmbeddings).values({ memoryId, embedding });
	});
}

export async function createMemoryWithEmbedding(input: CreateMemoryInput, embedding: number[]) {
	return db.transaction(async (tx) => {
		const [memory] = await tx
			.insert(memories)
			.values({
				userId: input.userId,
				type: input.type,
				title: input.title,
				content: input.content,
				importance: input.importance,
				confidence: input.confidence,
				sourceConversationId: input.sourceConversationId,
				sourceMessageId: input.sourceMessageId,
				isSensitive: input.isSensitive ?? false
			})
			.returning();

		const embeddingString = `[${embedding.join(',')}]`;
		await tx.insert(memoryEmbeddings).values({
			memoryId: memory.id,
			embedding: sql`${embeddingString}::vector`
		});

		return memory;
	});
}

export async function getMemory(userId: string, id: string) {
	const [result] = await db.select().from(memories).where(owned(userId, id)).limit(1);
	return result || null;
}

export async function getMemoriesByUserId(userId: string) {
	return db
		.select()
		.from(memories)
		.where(eq(memories.userId, userId))
		.orderBy(desc(memories.updatedAt));
}

export async function updateMemory(userId: string, id: string, input: UpdateMemoryInput) {
	const [result] = await db
		.update(memories)
		.set({
			...input,
			updatedAt: new Date()
		})
		.where(owned(userId, id))
		.returning();
	return result || null;
}

export async function deleteMemory(userId: string, id: string) {
	const [result] = await db.delete(memories).where(owned(userId, id)).returning();
	return result || null;
}

export async function deleteAllMemories(userId: string): Promise<void> {
	await db.delete(memories).where(eq(memories.userId, userId));
}

export async function searchMemories(userId: string, queryEmbedding: number[], limitVal = 20) {
	const embeddingString = `[${queryEmbedding.join(',')}]`;
	const distance = sql<number>`${memoryEmbeddings.embedding} <=> ${embeddingString}::vector`;

	const results = await db
		.select({
			id: memories.id,
			userId: memories.userId,
			type: memories.type,
			title: memories.title,
			content: memories.content,
			importance: memories.importance,
			confidence: memories.confidence,
			sourceConversationId: memories.sourceConversationId,
			sourceMessageId: memories.sourceMessageId,
			lastReferencedAt: memories.lastReferencedAt,
			isSensitive: memories.isSensitive,
			createdAt: memories.createdAt,
			updatedAt: memories.updatedAt,
			embedding: memoryEmbeddings.embedding,
			similarity: sql<number>`1 - (${distance})`
		})
		.from(memories)
		.innerJoin(memoryEmbeddings, eq(memories.id, memoryEmbeddings.memoryId))
		.where(eq(memories.userId, userId))
		.orderBy(distance)
		.limit(limitVal);

	return results;
}

/** Record only the memories that were actually selected for model context. */
export async function markMemoriesReferenced(memoryIds: string[]) {
	if (memoryIds.length === 0) return;
	await db
		.update(memories)
		.set({ lastReferencedAt: new Date(), updatedAt: new Date() })
		.where(inArray(memories.id, memoryIds));
}
