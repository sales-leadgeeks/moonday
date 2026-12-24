import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { db } from '../client';
import { characterProfiles, conversations, memories, messages } from '../schema';

export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;

export interface CreateConversationInput {
	userId: string;
	title?: string;
	activeCharacterId?: string;
	summary?: string;
	lastEmotionLabel?: string;
	lastMoodScore?: number;
}

export interface UpdateConversationInput {
	title?: string;
	activeCharacterId?: string | null;
	summary?: string;
	memoryExtractionEnabled?: boolean;
	lastEmotionLabel?: string | null;
	lastMoodScore?: number | null;
}

const owned = (userId: string, id: string) =>
	and(eq(conversations.id, id), eq(conversations.userId, userId));

export async function createConversation(input: CreateConversationInput): Promise<Conversation> {
	const [conversation] = await db
		.insert(conversations)
		.values({ ...input, title: input.title || 'New Reflection' })
		.returning();
	return conversation;
}

/** Creates a conversation that opens with the character's greeting. */
export async function startConversation(
	userId: string,
	character: { id: string; name: string }
): Promise<{ conversation: Conversation; greeting: Message }> {
	return db.transaction(async (tx) => {
		const [conversation] = await tx
			.insert(conversations)
			.values({
				userId,
				activeCharacterId: character.id,
				title: `Reflections with ${character.name}`
			})
			.returning();
		const [greeting] = await tx
			.insert(messages)
			.values({
				conversationId: conversation.id,
				role: 'assistant',
				content: `Hello! I'm here as ${character.name}. How are you feeling today? Let's navigate your thoughts together.`
			})
			.returning();
		return { conversation, greeting };
	});
}

export async function getConversation(userId: string, id: string): Promise<Conversation | null> {
	const [conversation] = await db.select().from(conversations).where(owned(userId, id)).limit(1);
	return conversation ?? null;
}

/**
 * Most recently active first, with the tone of the character each one was started with. With an ID,
 * only that conversation.
 */
export async function listConversations(userId: string, id?: string) {
	const rows = await db
		.select({ conversation: conversations, characterTone: characterProfiles.tone })
		.from(conversations)
		.leftJoin(characterProfiles, eq(conversations.activeCharacterId, characterProfiles.id))
		.where(id ? owned(userId, id) : eq(conversations.userId, userId))
		.orderBy(desc(conversations.updatedAt), desc(conversations.createdAt), desc(conversations.id));
	return rows.map(({ conversation, characterTone }) => ({
		...conversation,
		characterTone: characterTone ?? undefined
	}));
}

export async function updateConversation(
	userId: string,
	id: string,
	input: UpdateConversationInput
): Promise<Conversation | null> {
	const [conversation] = await db
		.update(conversations)
		.set({ ...input, updatedAt: new Date() })
		.where(owned(userId, id))
		.returning();
	return conversation ?? null;
}

/**
 * Deletes a conversation and its messages. Memories the user approved from it stay: they are
 * detached first, because deleting a memory's source message would delete the memory as well.
 */
export async function deleteConversation(userId: string, id: string): Promise<boolean> {
	return db.transaction(async (tx) => {
		const [conversation] = await tx
			.select({ id: conversations.id })
			.from(conversations)
			.where(owned(userId, id))
			.limit(1);
		if (!conversation) return false;

		await tx
			.update(memories)
			.set({ sourceMessageId: null })
			.where(
				inArray(
					memories.sourceMessageId,
					tx.select({ id: messages.id }).from(messages).where(eq(messages.conversationId, id))
				)
			);
		await tx.delete(conversations).where(eq(conversations.id, id));
		return true;
	});
}

/**
 * Copies a conversation up to and including one message into a new one. Returns `null` when the
 * user has no such conversation or it has no such message.
 */
export async function branchConversation(
	userId: string,
	conversationId: string,
	messageId: string
): Promise<{ conversation: Conversation; messages: Message[] } | null> {
	return db.transaction(async (tx) => {
		const [source] = await tx
			.select()
			.from(conversations)
			.where(owned(userId, conversationId))
			.limit(1);
		const [branchPoint] = source
			? await tx
					.select({ id: messages.id })
					.from(messages)
					.where(and(eq(messages.id, messageId), eq(messages.conversationId, conversationId)))
					.limit(1)
			: [];
		if (!branchPoint) return null;

		const thread = await tx
			.select()
			.from(messages)
			.where(eq(messages.conversationId, conversationId))
			.orderBy(asc(messages.createdAt), asc(messages.id));
		const copied = thread.slice(0, thread.findIndex(({ id }) => id === branchPoint.id) + 1);

		const [conversation] = await tx
			.insert(conversations)
			.values({
				userId,
				activeCharacterId: source.activeCharacterId,
				memoryExtractionEnabled: source.memoryExtractionEnabled,
				title: `Branch: ${source.title || 'Reflection'}`
			})
			.returning();
		const branched = await tx
			.insert(messages)
			.values(
				copied.map((message) => ({
					conversationId: conversation.id,
					role: message.role,
					content: message.content,
					provider: message.provider,
					model: message.model,
					emotionLabel: message.emotionLabel,
					moodScore: message.moodScore,
					emotionConfidence: message.emotionConfidence,
					// Keeping the original times keeps the original order; one shared insert time would not.
					createdAt: message.createdAt
				}))
			)
			.returning();
		return { conversation, messages: branched };
	});
}
