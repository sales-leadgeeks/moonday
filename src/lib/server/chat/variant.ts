import { say } from '$lib/server/messages';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import type { AIProviderName, ChatMessage } from '../ai/types';
import { createExecutionContext, DEFAULT_CHAT_EXECUTION_CONTEXT } from '../capabilities';
import { getConfig } from '../config';
import { db } from '../db';
import type { Conversation, Message } from '../db/queries/conversations';
import { sentAfter } from '../db/queries/messages';
import { conversations, messages } from '../db/schema';
import { ApiError } from '../http/errors';
import { buildCoViewerInstructions } from '../prompts/co-viewer';
import { linkContext } from '../prompts/untrusted';
import {
	findOrStartConversation,
	loadPromptContext,
	toHistoryRecord,
	readEmotion,
	readTone,
	storedTone,
	storeUserMessage,
	type TurnEmotion
} from './context';
import { getConversation } from '../db/queries/conversations';
import { isAutomaticConversationTitle, throwIfCancelled } from './lifecycle';
import type { PreparedTurn } from './reply';
import { detectCrisisSignals, type CrisisCategory } from '../../safety/crisis';
import { beginningAndEnd } from '../../safety/support';
import { forgetJudgement, judgementOf, rememberJudgement } from './recent-danger';
import { providerFor, type ChatRequest } from './request';
import { meantFor } from './who-answers';
import { evaluateTurnSafety, wasInDanger, withSafetyGuidance } from './safety';

/**
 * Prepares the web-only kinds of turn: editing a message, rerolling a reply, and replies that use
 * images, video, a link, a co-viewer mode or web search. Generation itself is shared with ordinary
 * turns (`reply.ts`).
 */

type Answered = { message: Pick<Message, 'id' | 'content'>; emotion: TurnEmotion };

function notFound(message: string): ApiError {
	return new ApiError(404, 'NOT_FOUND', message);
}

const movedOn = () => new ApiError(409, 'CONVERSATION_MOVED_ON', say.refusals.conversationMovedOn);

/**
 * What an edit of this message deletes. Refuses when that would be anything whoever asks has not seen: a message from
 * another device may well be older than the newest one on their screen.
 */
async function whatFollows(
	source: Pick<typeof db, 'select'>,
	conversationId: string,
	messageId: string,
	seen: readonly string[] | null | undefined
): Promise<string[]> {
	const later = await source
		.select({ id: messages.id })
		.from(messages)
		.where(and(eq(messages.conversationId, conversationId), sentAfter(messageId)));
	const ids = later.map(({ id }) => id);
	if (seen && ids.some((id) => !seen.includes(id))) throw movedOn();
	return ids;
}

/** Rewrites a user message and drops everything that was said after it. */
async function editMessage(
	conversation: Conversation,
	messageId: string,
	content: string,
	seen: readonly string[] | null | undefined,
	signal: AbortSignal,
	chosen?: AIProviderName
): Promise<Answered> {
	const [original] = await db
		.select({ createdAt: messages.createdAt })
		.from(messages)
		.where(
			and(
				eq(messages.id, messageId),
				eq(messages.conversationId, conversation.id),
				eq(messages.role, 'user')
			)
		)
		.limit(1);
	if (!original) throw notFound(say.refusals.messageToEditGone);
	await whatFollows(db, conversation.id, messageId, seen);

	// Classified before the transaction, which must not stay open during a provider call.
	const emotion = await readEmotion(content, signal, chosen);
	const message = await db.transaction(async (tx) => {
		// The conversation first, like everybody who changes one. The recap may have moved on since it was read.
		const [current] = await tx
			.select({ covered: conversations.summaryThroughMessageId })
			.from(conversations)
			.where(eq(conversations.id, conversation.id))
			.for('update');
		if (!current) throw notFound(say.refusals.messageToEditGone);
		// Asked again, now that nobody can add anything: reading the tone took a while.
		const laterIds = await whatFollows(tx, conversation.id, messageId, seen);
		if (laterIds.length > 0) {
			await tx.delete(messages).where(inArray(messages.id, laterIds));
		}
		const [edited] = await tx
			.update(messages)
			.set({
				content,
				...storedTone(emotion),
				provider: meantFor(chosen),
				// A copy from another conversation counts on no day. New words are said now, and only here.
				...(original.createdAt < conversation.createdAt ? { createdAt: sql`now()` } : {})
			})
			.where(eq(messages.id, messageId))
			.returning();
		// An edit further up has deleted it meanwhile.
		if (!edited) throw notFound(say.refusals.messageToEditGone);

		// A recap that reaches this far (or nobody knows how far) may quote what was just removed.
		const { covered } = current;
		const isRecapOutdated = covered === null || [messageId, ...laterIds].includes(covered);
		await tx
			.update(conversations)
			.set({
				...(isRecapOutdated ? { summary: null, summaryThroughMessageId: null } : {}),
				lastEmotionLabel: storedTone(emotion).emotionLabel,
				lastMoodScore: storedTone(emotion).moodScore,
				updatedAt: new Date()
			})
			.where(eq(conversations.id, conversation.id));
		return edited;
	});
	if (emotion.isGuess) forgetJudgement(messageId);
	else rememberJudgement(messageId, emotion.danger ?? null);
	return { message, emotion };
}

/** What the AI service made of the danger in a message, asked now if nobody has or nobody remembers. */
async function dangerIn(
	message: { id: string; content: string },
	signal: AbortSignal,
	chosen?: AIProviderName
): Promise<CrisisCategory | undefined> {
	const known = judgementOf(message.id);
	if (known !== undefined) return known ?? undefined;
	// The rules have found something already, and that is enough.
	if (detectCrisisSignals(beginningAndEnd(message.content))) return undefined;
	const { danger, isGuess } = await readEmotion(message.content, signal, chosen);
	if (!isGuess) rememberJudgement(message.id, danger ?? null);
	return danger;
}

/** The stored message a reroll answers again, with the tone it was given the first time, or gets now if nobody was there. */
async function findRerollTarget(
	conversationId: string,
	messageId: string,
	signal: AbortSignal,
	chosen?: AIProviderName
): Promise<Answered> {
	const [message] = await db
		.select()
		.from(messages)
		.where(and(eq(messages.conversationId, conversationId), eq(messages.role, 'user')))
		.orderBy(desc(messages.createdAt), desc(messages.id))
		.limit(1);
	if (!message) throw notFound(say.refusals.nothingToReroll);
	// Somebody went on elsewhere, and would get an answer to words that nobody here has asked about.
	if (message.id !== messageId) throw movedOn();
	// Whom it is meant for now, so that it stays with the model on this machine also when that has no answer.
	if (message.provider !== meantFor(chosen)) {
		await db
			.update(messages)
			.set({ provider: meantFor(chosen) })
			.where(eq(messages.id, message.id));
	}
	if (!message.emotionLabel) return { message, emotion: await readTone(message, signal, chosen) };
	return {
		message,
		emotion: {
			primaryEmotion: message.emotionLabel,
			moodScore: message.moodScore ?? 0,
			// Rows from before confidence was stored have none; the client then uses its own default.
			confidence: message.emotionConfidence ?? undefined,
			shouldStoreMemory: false,
			danger: await dangerIn(message, signal, chosen)
		}
	};
}

async function storeAndRead(
	conversationId: string,
	content: string,
	signal: AbortSignal,
	provider: AIProviderName | undefined
) {
	const message = await storeUserMessage(conversationId, content, provider);
	return { message, emotion: await readTone(message, signal, provider) };
}

export async function prepareVariantTurn(
	userId: string,
	request: ChatRequest,
	signal: AbortSignal
): Promise<PreparedTurn> {
	const { editId, rerollId, images, videos, urlContext, coViewerMode } = request;
	const config = getConfig();
	const { features } = config;
	const provider = providerFor(request, config);
	throwIfCancelled(signal);
	// What these two are about is in a conversation. Starting an empty one instead would only leave that behind.
	const isGone = async () =>
		!request.conversationId || !(await getConversation(userId, request.conversationId));
	if ((editId || rerollId) && (await isGone())) {
		throw notFound(editId ? say.refusals.messageToEditGone : say.refusals.nothingToReroll);
	}
	const { conversation, character } = await findOrStartConversation(
		userId,
		request.conversationId,
		request.characterId
	);
	throwIfCancelled(signal);

	const { message, emotion } = editId
		? await editMessage(conversation, editId, request.message, request.replaces, signal, provider)
		: rerollId
			? await findRerollTarget(conversation.id, rerollId, signal, provider)
			: await storeAndRead(conversation.id, request.message, signal, provider);
	throwIfCancelled(signal);
	// Checked on the text being answered: for a reroll, that is the stored message.
	const turnSafety = evaluateTurnSafety(message.content, emotion.danger);

	const { systemPrompt, history, usedMemories } = await loadPromptContext({
		userId,
		character,
		// An edit may have dropped the recap.
		conversation: (editId && (await getConversation(userId, conversation.id))) || conversation,
		message,
		recallMemories: true,
		language: request.language,
		timeZone: request.timeZone,
		provider,
		signal
	});

	const transientContext = Boolean(images.length || videos.length || urlContext);
	const sections = [
		systemPrompt,
		coViewerMode ? buildCoViewerInstructions(coViewerMode) : '',
		transientContext
			? '[Transient multimodal context]\nUser-provided images, videos, and link previews are for this response only. Do not claim they are saved, do not suggest them as memories, and do not refer to them in later turns unless the user shares them again.'
			: ''
	].filter(Boolean);
	const sharedLink = urlContext ? linkContext(urlContext) : '';
	const base64 = (dataUrl: string) => dataUrl.slice(dataUrl.indexOf(',') + 1);
	const answeredExtras: Partial<ChatMessage> = {
		...(urlContext ? { sharedUrl: urlContext.url } : {}),
		...(images.length
			? {
					images: images.map(({ mediaType, dataUrl }) => ({ mediaType, data: base64(dataUrl) }))
				}
			: {}),
		...(videos.length
			? {
					videos: videos.map(({ mediaType, dataUrl }) => ({ mediaType, data: base64(dataUrl) }))
				}
			: {})
	};
	const historyRecords = history.map(toHistoryRecord);
	// Somebody in danger needs a person, not search results about it. Also not a moment later.
	const inDanger = Boolean(turnSafety) || wasInDanger(history);
	const mayResearch = request.enableWebSearch && !inDanger;

	return {
		userId,
		conversationId: conversation.id,
		conversationTitle: conversation.title,
		userMessageId: message.id,
		previousMessageId: history.at(-2)?.id ?? null,
		userMessage: message.content,
		emotion,
		usedMemories,
		safety: turnSafety?.safety,
		chatMessages: [
			// Safety guidance goes last so it wins over persona and co-viewer sections.
			{
				role: 'system',
				content: withSafetyGuidance(sections.join('\n\n'), turnSafety, history)
			},
			...historyRecords.map((record, index) =>
				history[index].id === message.id
					? { ...record, content: `${record.content}${sharedLink}`, ...answeredExtras }
					: record
			)
		],
		historyRecords,
		provider,
		temperature: character.temperature,
		stream: request.stream,
		enableWebSearch: mayResearch,
		executionContext: mayResearch
			? createExecutionContext({ capabilities: { tools: true, browser: true } })
			: DEFAULT_CHAT_EXECUTION_CONTEXT,
		// The same words saved once more, too: a reply that was still on its way may have arrived since.
		replaceReplies: Boolean(rerollId || editId),
		shouldGenerateConversationTitle:
			!editId && !inDanger && isAutomaticConversationTitle(conversation.title),
		suggestMemories:
			features.memoryExtraction &&
			request.enableMemoryExtraction !== false &&
			conversation.memoryExtractionEnabled &&
			request.doNotRemember !== true &&
			!inDanger,
		transientContext,
		signal
	};
}
