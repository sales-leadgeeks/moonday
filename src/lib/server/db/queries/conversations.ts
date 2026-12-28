import { randomUUID } from 'node:crypto';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { builtinCharacter, DEFAULT_CHARACTER_KEY } from '../../../characters/builtin';
import { t } from '../../../i18n';
import { detectCrisisSignals } from '../../../safety/crisis';
import { beginningAndEnd } from '../../../safety/support';
import { LOCAL_PROVIDER } from '../../../config/provider-defaults';
import { characterKey } from '../../characters/resolve';
import { say } from '../../messages';
import { db } from '../client';
import { characterProfiles, conversations, messages } from '../schema';
import { lastAsked } from './kept-local';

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
		.values({ ...input, title: input.title || say.written.newConversation })
		.returning();
	return conversation;
}

/** A name somebody made up can claim anything, so MOONDAY only introduces itself as one of its own. */
function greetingOf({ key }: { key: string }): string {
	const known = builtinCharacter(key);
	return known ? say.written.greeting(t.builtin[known.key]) : say.written.plainGreeting;
}

/** Creates a conversation that opens with the character's greeting. */
export async function startConversation(
	userId: string,
	character: { id: string; key: string }
): Promise<{ conversation: Conversation; greeting: Message }> {
	return db.transaction(async (tx) => {
		const [conversation] = await tx
			.insert(conversations)
			.values({
				userId,
				activeCharacterId: character.id,
				title: say.written.newConversation
			})
			.returning();
		const [greeting] = await tx
			.insert(messages)
			.values({
				conversationId: conversation.id,
				role: 'assistant',
				content: greetingOf(character)
			})
			.returning();
		return { conversation, greeting };
	});
}

export async function getConversation(userId: string, id: string): Promise<Conversation | null> {
	const [conversation] = await db.select().from(conversations).where(owned(userId, id)).limit(1);
	return conversation ?? null;
}

/** As much of the last message as a list of conversations shows. */
const PREVIEW_LENGTH = 160;

/** On one line, and without cutting an emoji in half. */
function beginningOf(text: string): string | null {
	const line = text
		.trim()
		.replace(/\s+/g, ' ')
		.slice(0, PREVIEW_LENGTH * 2);
	return Array.from(line).slice(0, PREVIEW_LENGTH).join('') || null;
}

const RAW_FOR_MS = 7 * 24 * 60 * 60_000;
/** The list stands open next to whoever is in the room. It does not repeat what somebody wrote in danger. */
const isStillRaw = (text: string, at: Date | null) =>
	at !== null &&
	Date.now() - at.getTime() < RAW_FOR_MS &&
	detectCrisisSignals(beginningAndEnd(text)) !== null;

/** The user's conversations, the one used last first, each with the beginning of its last message. */
export async function listConversations(userId: string, id?: string) {
	// One look into the index for each conversation, instead of reading all messages for their last ones.
	const last = db
		.select({ content: messages.content, createdAt: messages.createdAt })
		.from(messages)
		.where(
			and(
				eq(messages.conversationId, conversations.id),
				inArray(messages.role, ['user', 'assistant'])
			)
		)
		.orderBy(desc(messages.createdAt), desc(messages.id))
		.limit(1)
		.as('last_message');
	const said = db
		.select({ content: messages.content, createdAt: messages.createdAt })
		.from(messages)
		.where(and(eq(messages.conversationId, conversations.id), eq(messages.role, 'user')))
		.orderBy(desc(messages.createdAt), desc(messages.id))
		.limit(1)
		.as('last_said');
	const asked = lastAsked();
	const rows = await db
		.select({
			conversation: conversations,
			character: {
				id: characterProfiles.id,
				userId: characterProfiles.userId,
				tone: characterProfiles.tone
			},
			provider: asked.provider,
			last: last.content,
			lastAt: last.createdAt,
			said: said.content,
			saidAt: said.createdAt
		})
		.from(conversations)
		.leftJoin(characterProfiles, eq(conversations.activeCharacterId, characterProfiles.id))
		.leftJoinLateral(last, sql`true`)
		.leftJoinLateral(said, sql`true`)
		.leftJoinLateral(asked, sql`true`)
		.where(id ? owned(userId, id) : eq(conversations.userId, userId))
		.orderBy(desc(conversations.updatedAt), desc(conversations.createdAt), desc(conversations.id));
	return rows.map(({ conversation, character, provider, last, lastAt, said, saidAt }) => {
		const preview = beginningOf(last ?? '');
		return {
			...conversation,
			characterKey: character ? characterKey(character) : DEFAULT_CHARACTER_KEY,
			isKeptLocal: provider === LOCAL_PROVIDER,
			// Only what would be shown is read: the rules take their time, and the list is asked for often. A reply often says once more
			// what it answers.
			...(preview &&
			(isStillRaw(preview, lastAt) || isStillRaw(beginningOf(said ?? '') ?? '', saidAt))
				? { preview: null, isPreviewHidden: true }
				: { preview, isPreviewHidden: false })
		};
	});
}

/** Gives it a name, or changes how it is remembered. Nothing was said, so it stays where it is in the list. */
export async function updateConversation(
	userId: string,
	id: string,
	input: UpdateConversationInput
): Promise<Conversation | null> {
	const [conversation] = await db
		.update(conversations)
		.set(input)
		.where(owned(userId, id))
		.returning();
	return conversation ?? null;
}

/** Deletes a conversation and its messages. Memories the user approved from it stay. */
export async function deleteConversation(userId: string, id: string): Promise<boolean> {
	const deleted = await db
		.delete(conversations)
		.where(owned(userId, id))
		.returning({ id: conversations.id });
	return deleted.length > 0;
}

const COPIED_AT_ONCE = 1_000;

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
				title: say.written.branchOf(source.title || say.written.newConversation)
			})
			.returning();
		const branched: Message[] = [];
		const ids = new Map(copied.map(({ id }) => [id, randomUUID() as string]));
		// In parts, because a statement takes only so many values.
		for (let start = 0; start < copied.length; start += COPIED_AT_ONCE) {
			const part = copied.slice(start, start + COPIED_AT_ONCE);
			const rows = await tx
				.insert(messages)
				.values(
					part.map((message) => ({
						id: ids.get(message.id),
						conversationId: conversation.id,
						replyToId: (message.replyToId && ids.get(message.replyToId)) || null,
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
			branched.push(...rows);
		}

		// The recap goes along if the branch begins after it. Rows come back in the order they went in.
		const covered = copied.findIndex(({ id }) => id === source.summaryThroughMessageId);
		if (covered === -1 || branched.length !== copied.length)
			return { conversation, messages: branched };
		const [withRecap] = await tx
			.update(conversations)
			.set({ summary: source.summary, summaryThroughMessageId: branched[covered].id })
			.where(eq(conversations.id, conversation.id))
			.returning();
		return { conversation: withRecap, messages: branched };
	});
}
