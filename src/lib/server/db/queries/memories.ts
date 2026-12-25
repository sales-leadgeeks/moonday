import { db } from '../client';
import { conversations, memories, memoryEmbeddings, messages } from '../schema';
import { and, eq, desc, inArray, isNull, sql } from 'drizzle-orm';
import { ONGOING_TYPES, type MemoryType } from '../../../types/memory';

export type StoredMemory = typeof memories.$inferSelect;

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
	completedAt?: Date | null;
}

/** More would change nothing: such a memory comes up only when nothing else fits. */
export const MAX_NOT_RELEVANT = 5;

const owned = (userId: string, id: string) => and(eq(memories.id, id), eq(memories.userId, userId));

/**
 * Where a memory came from, as far as that still exists and is the user's own. Anything else is left out
 * without a word: the answer must not tell whether somebody else has a conversation with that ID.
 */
async function ownSources(
	userId: string,
	{
		sourceConversationId,
		sourceMessageId
	}: Pick<CreateMemoryInput, 'sourceConversationId' | 'sourceMessageId'>
) {
	const [conversation] = sourceConversationId
		? await db
				.select({ id: conversations.id })
				.from(conversations)
				.where(and(eq(conversations.id, sourceConversationId), eq(conversations.userId, userId)))
				.limit(1)
		: [];
	const [message] = sourceMessageId
		? await db
				.select({ id: messages.id })
				.from(messages)
				.innerJoin(conversations, eq(messages.conversationId, conversations.id))
				.where(and(eq(messages.id, sourceMessageId), eq(conversations.userId, userId)))
				.limit(1)
		: [];
	return {
		sourceConversationId: conversation?.id ?? null,
		sourceMessageId: message?.id ?? null
	};
}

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
			isSensitive: input.isSensitive ?? false,
			...(await ownSources(input.userId, input))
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

/** Goals, projects and open threads that are not done, the most important first. Sensitive ones stay out. */
export async function listOngoing(userId: string, limit: number) {
	return db
		.select()
		.from(memories)
		.where(
			and(
				eq(memories.userId, userId),
				eq(memories.isSensitive, false),
				isNull(memories.completedAt),
				inArray(memories.type, [...ONGOING_TYPES])
			)
		)
		.orderBy(desc(memories.importance), desc(memories.updatedAt), desc(memories.id))
		.limit(limit);
}

export async function updateMemory(userId: string, id: string, input: UpdateMemoryInput) {
	const [result] = await db
		.update(memories)
		.set({
			...input,
			// What was wrong with it may be what has just been corrected.
			...(input.title !== undefined || input.content !== undefined ? { notRelevantCount: 0 } : {}),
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

/** The same memory again, after it was deleted by mistake. Where it came from may be gone by now. */
export async function putMemoryBack(memory: StoredMemory): Promise<StoredMemory> {
	const [result] = await db
		.insert(memories)
		.values({ ...memory, ...(await ownSources(memory.userId, memory)) })
		.returning();
	return result;
}

/** How close the nearest memories are to a vector, nearest first, by memory ID. */
export async function getMemorySimilarities(
	userId: string,
	embedding: number[],
	limit: number
): Promise<Map<string, number>> {
	const distance = sql<number>`${memoryEmbeddings.embedding} <=> ${`[${embedding.join(',')}]`}::vector`;
	const nearest = await db
		.select({ id: memories.id, similarity: sql<number>`1 - (${distance})` })
		.from(memories)
		.innerJoin(memoryEmbeddings, eq(memories.id, memoryEmbeddings.memoryId))
		.where(eq(memories.userId, userId))
		.orderBy(distance)
		.limit(limit);
	return new Map(nearest.map(({ id, similarity }) => [id, similarity]));
}

/** Records which memories a reply was given. That is use and not a change, so `updatedAt` stays. */
export async function markMemoriesReferenced(memoryIds: string[]) {
	if (memoryIds.length === 0) return;
	await db
		.update(memories)
		.set({ lastReferencedAt: new Date() })
		.where(inArray(memories.id, memoryIds));
}

/** The user said that a memory did not belong in a conversation. It comes up less from now on. */
export async function markMemoryNotRelevant(userId: string, id: string): Promise<boolean> {
	const marked = await db
		.update(memories)
		.set({ notRelevantCount: sql`least(${memories.notRelevantCount} + 1, ${MAX_NOT_RELEVANT})` })
		.where(owned(userId, id))
		.returning({ id: memories.id });
	return marked.length > 0;
}
