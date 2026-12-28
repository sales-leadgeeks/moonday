import type { CrisisCategory } from '../../safety/crisis';
import { eq } from 'drizzle-orm';
import { sideTaskProvider } from '../ai/side-tasks';
import type { AIProviderName } from '../ai/types';
import { fenceQuotes } from '../prompts/untrusted';
import { rememberJudgement } from './recent-danger';
import {
	historyBudget,
	MAX_OPEN_MESSAGES,
	MIN_WINDOW_MESSAGES,
	tokensOf
} from '../conversations/window';
import { condenseConversation, fitWithRecap } from '../conversations/summary';
import { MAX_MESSAGE_LENGTH } from '../../chat/composer';
import { db } from '../db';
import { isDiskFull } from '../db/client';
import { isMissingParent } from '../db/errors';
import { ApiError } from '../http/errors';
import { say } from '../messages';
import { ConversationChangedError } from './lifecycle';
import { conversations, messages, userProfiles } from '../db/schema';
import {
	getConversation,
	startConversation,
	type Conversation,
	type Message
} from '../db/queries/conversations';
import { getMessagesSince, nextMoment } from '../db/queries/messages';
import { classifyEmotion } from '../emotion/classify';
import { toStoredConfidence } from '../emotion/confidence';
import { logError } from '../logging';
import { retrieveRelevantMemories, type RetrievedMemory } from '../memory/retrieve';
import {
	buildSystemPrompt,
	compileUserPersona,
	describeNow,
	type CharacterProfile
} from '../prompts';
import { resolveCharacter, type ResolvedCharacter } from '../characters/resolve';
import { throwIfCancelled } from './lifecycle';
import { meantFor } from './who-answers';

/** What a reply is based on, shared by ordinary turns and the web-only variants. */

export type TurnEmotion = {
	primaryEmotion: string;
	moodScore: number;
	confidence?: number;
	shouldStoreMemory: boolean;
	danger?: CrisisCategory;
	/** Nobody was asked; see `EmotionAnalysis`. */
	isGuess?: boolean;
};

export type ResponseLanguagePreference = 'auto' | 'en' | 'id';

/**
 * The conversation a message belongs to, and who answers in it. Whoever was asked for stays from then on; when nobody
 * was, the character of the conversation answers. A conversation that is gone does not take the message with it.
 */
export async function findOrStartConversation(
	userId: string,
	conversationId: string | undefined,
	characterReference: string | undefined
): Promise<{ conversation: Conversation; character: ResolvedCharacter }> {
	const existing = conversationId ? await getConversation(userId, conversationId) : null;
	const character = await resolveCharacter(
		userId,
		characterReference ?? existing?.activeCharacterId
	);
	if (!existing) {
		return { conversation: (await startConversation(userId, character)).conversation, character };
	}
	if (existing.activeCharacterId !== character.id) {
		await db
			.update(conversations)
			.set({ activeCharacterId: character.id })
			.where(eq(conversations.id, existing.id));
	}
	return { conversation: existing, character };
}

/** Classifies a message; the confidence is normalised so it can be stored as it is. */
export async function readEmotion(
	message: string,
	signal?: AbortSignal,
	/** Who writes the reply, if that was chosen. */
	chosen?: AIProviderName
): Promise<TurnEmotion> {
	const analysis = await classifyEmotion(message, signal, sideTaskProvider(chosen));
	return { ...analysis, confidence: toStoredConfidence(analysis.confidence) ?? undefined };
}

/** The tone as it is stored: nothing, when nobody has read the message. */
export const storedTone = (emotion: TurnEmotion) =>
	emotion.isGuess
		? { emotionLabel: null, moodScore: null, emotionConfidence: null }
		: {
				emotionLabel: emotion.primaryEmotion,
				moodScore: emotion.moodScore,
				emotionConfidence: emotion.confidence ?? null
			};

/** Labels a stored user message and shows its tone on the conversation. */
export async function recordEmotion(
	conversationId: string,
	messageId: string,
	emotion: TurnEmotion
): Promise<void> {
	if (emotion.isGuess) return;
	await db.update(messages).set(storedTone(emotion)).where(eq(messages.id, messageId));
	await db
		.update(conversations)
		.set({
			lastEmotionLabel: emotion.primaryEmotion,
			lastMoodScore: emotion.moodScore,
			updatedAt: new Date()
		})
		.where(eq(conversations.id, conversationId));
}

/** The routes ask this before; the terminal comes straight here. */
export function assertNotTooLong(content: string): void {
	if (content.length > MAX_MESSAGE_LENGTH) {
		throw new ApiError(400, 'MESSAGE_TOO_LONG', say.refusals.messageTooLong);
	}
}

/** Stores the user's message, before anything that can fail or be cancelled, so it is never silently lost. */
export async function storeUserMessage(
	conversationId: string,
	content: string,
	chosen?: AIProviderName
): Promise<Message> {
	assertNotTooLong(content);
	if (isDiskFull()) throw new ApiError(507, 'DISK_FULL', say.refusals.diskFull);
	const [message] = await db
		.insert(messages)
		.values({
			conversationId,
			role: 'user',
			content,
			// It stays with whom it was meant for, also when nobody answers.
			provider: meantFor(chosen),
			createdAt: await nextMoment(conversationId)
		})
		.returning()
		.catch((error: unknown) => {
			// It was deleted, or replaced by a backup, since it was looked for.
			throw isMissingParent(error) ? new ConversationChangedError() : error;
		});
	// It belongs at the top of the list, also when no reply follows.
	await db
		.update(conversations)
		.set({ updatedAt: new Date() })
		.where(eq(conversations.id, conversationId));
	return message;
}

/** Reads the tone of a stored message and labels it with that. */
export async function readTone(
	{ id, conversationId, content }: Pick<Message, 'id' | 'conversationId' | 'content'>,
	signal?: AbortSignal,
	chosen?: AIProviderName
): Promise<TurnEmotion> {
	throwIfCancelled(signal);
	const emotion = await readEmotion(content, signal, chosen);
	if (!emotion.isGuess) rememberJudgement(id, emotion.danger ?? null);
	await recordEmotion(conversationId, id, emotion);
	return emotion;
}

/** How long somebody waits for a recap before the reply begins. */
const RECAP_PATIENCE_MS = 10_000;

/**
 * The messages after the recap, up to and including the one being answered, oldest first. The end is fixed
 * by that message rather than by "the latest", so a second tab cannot slip a message into this prompt.
 *
 * All of them go along, also very long ones. Only a conversation whose recap has not caught up yet (it was
 * just restored, say) has far too many; then the newest go, the others only as the user's own words, and `summary.ts` reads those
 * after the reply.
 */
async function loadHistory(
	conversation: Conversation,
	answeredMessageId: string,
	provider?: AIProviderName,
	signal?: AbortSignal
): Promise<{ history: Message[]; recap: string | null }> {
	const load = async (current: Conversation) => {
		const history = await getMessagesSince(
			current.id,
			current.summaryThroughMessageId,
			MAX_OPEN_MESSAGES,
			{ throughId: answeredMessageId }
		);
		// Twice the budget, because the recap follows only after a reply and one may be under way. The last ones
		// do not count: the recap always leaves some open, and this reply and its question are new.
		const beforeLast = history.slice(0, -(MIN_WINDOW_MESSAGES + 2));
		return {
			history,
			// Without the message it reaches to, nobody knows what the recap covers.
			recap: current.summaryThroughMessageId ? current.summary : null,
			// With a full page there may be more before it.
			isTooMuch: history.length === MAX_OPEN_MESSAGES || tokensOf(beforeLast) > historyBudget() * 2
		};
	};
	const now = await load(conversation);
	if (!now.isTooMuch) return now;
	// An edit far back or a branch has taken the recap away. It is made first this time, or the reply would not know the
	// older part.
	await condenseConversation(conversation.userId, conversation.id, sideTaskProvider(provider), {
		signal,
		patienceMs: RECAP_PATIENCE_MS
	});
	const then = await load(
		(await getConversation(conversation.userId, conversation.id)) ?? conversation
	);
	if (!then.isTooMuch) return then;
	const { window, recap } = fitWithRecap(then.recap, then.history, historyBudget() * 2);
	return { history: window, recap };
}

export type HistoryRecord = { role: 'user' | 'assistant'; content: string };

/**
 * A stored message as the model sees it. Only MOONDAY itself speaks as `system`; a stored message that
 * claims to, for example from an edited backup, is something the user said.
 */
export function toHistoryRecord({
	role,
	content
}: Pick<Message, 'role' | 'content'>): HistoryRecord {
	return role === 'assistant' ? { role, content } : { role: 'user', content: fenceQuotes(content) };
}

async function loadPersona(userId: string): Promise<string> {
	try {
		const [profile] = await db
			.select()
			.from(userProfiles)
			.where(eq(userProfiles.id, userId))
			.limit(1);
		return profile ? compileUserPersona(profile) : '';
	} catch (error) {
		// A reply without the profile is better than no reply.
		logError('chat.profile_load_failed', error, { route: 'chat', operation: 'load_profile' });
		return '';
	}
}

export interface PromptContextOptions {
	userId: string;
	character: CharacterProfile;
	conversation: Conversation;
	message: Pick<Message, 'id' | 'content'>;
	recallMemories: boolean;
	language?: ResponseLanguagePreference;
	/** Where the user is, so that "tonight" is theirs. */
	timeZone?: string;
	/** Who answers, if that was chosen. */
	provider?: AIProviderName;
	signal?: AbortSignal;
}

export interface PromptContext {
	systemPrompt: string;
	history: Message[];
	usedMemories: RetrievedMemory[];
}

/** Gathers relevant memories, recent history and the persona into the prompt for one reply. */
export async function loadPromptContext(options: PromptContextOptions): Promise<PromptContext> {
	const { userId, character, message, recallMemories, language, timeZone, provider, signal } =
		options;
	// Memory recall uses the same conservative boundaries for every client: sensitive memories are
	// never inserted into ordinary chat context.
	const [usedMemories, { history, recap }, persona] = await Promise.all([
		recallMemories
			? retrieveRelevantMemories(userId, message.content, undefined, undefined, timeZone)
			: [],
		loadHistory(options.conversation, message.id, provider, signal),
		loadPersona(userId)
	]);
	throwIfCancelled(signal);

	const systemPrompt = buildSystemPrompt(
		character,
		usedMemories.length
			? usedMemories.map((memory) => `- [${memory.type}] ${memory.content}`).join('\n')
			: '',
		describeNow(timeZone),
		persona,
		message.content,
		language,
		recap ?? ''
	);
	return { systemPrompt, history, usedMemories };
}
