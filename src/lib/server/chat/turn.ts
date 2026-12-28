import { beginningAndEnd } from '../../safety/support';
import type { AIProviderName } from '../ai/types';
import { localOwner } from '../auth/current-user';
import { DEFAULT_CHAT_EXECUTION_CONTEXT, type ExecutionContext } from '../capabilities';
import { getConfig } from '../config';
import { logError } from '../logging';
import {
	findOrStartConversation,
	loadPromptContext,
	toHistoryRecord,
	readTone,
	assertNotTooLong,
	storeUserMessage,
	type ResponseLanguagePreference
} from './context';
import { classifyChatTurnError } from './errors';
import type { ChatTurnEvent } from './events';
import { isAutomaticConversationTitle, isChatTurnCancelled, throwIfCancelled } from './lifecycle';
import { runPreparedTurn, type PreparedTurn } from './reply';
import { suppliedContext } from '../prompts/untrusted';
import { evaluateTurnSafety, wasInDanger, withSafetyGuidance } from './safety';
import { chosenFor } from './who-answers';

export type { ChatTurnError } from './errors';
export type { ChatTurnEvent, ChatTurnSafety } from './events';

/**
 * Client-agnostic chat turn service. This is the application layer every Moonday
 * client (web route, terminal CLI) drives: it owns the conversational pipeline —
 * persistence, emotion, memory recall, prompt compilation, provider routing,
 * streaming, and post-turn bookkeeping.
 *
 * It deliberately contains no HTTP, SSE, terminal, or filesystem concerns, and it
 * never executes tools or shell commands. Transient context (stdin, explicit
 * files) is model-only data: it is never persisted and never triggers memory
 * extraction.
 */

export type ChatTurnOptions = {
	/** Whose conversation this is; the installation's local user when absent. */
	userId?: string;
	conversationId?: string;
	message: string;
	characterId?: string;
	provider?: AIProviderName;
	/** See `chosenFor`. */
	isChosenHere?: boolean;
	model?: string;
	/** Model-only context (e.g. piped stdin, explicit files). Never persisted. */
	transientContext?: string;
	/** Short label describing the transient context source, e.g. "stdin". */
	transientContextLabel?: string;
	/** Use a single non-streaming provider response when the transport requests it. */
	stream?: boolean;
	enableMemoryRetrieval?: boolean;
	enableMemoryExtraction?: boolean;
	doNotRemember?: boolean;
	language?: ResponseLanguagePreference;
	timeZone?: string;
	/** Transport cancellation signal. Cancellation never persists partial assistant text. */
	signal?: AbortSignal;
	/** Called as soon as the message is stored, long before the reply begins. */
	onStored?: (conversationId: string) => void;
	/** Trusted application policy; ordinary chat defaults to deny-all capabilities. */
	executionContext?: ExecutionContext;
};

async function prepareTurn(options: ChatTurnOptions): Promise<PreparedTurn> {
	const { message, transientContext, transientContextLabel = 'stdin', signal } = options;
	const { features } = getConfig();
	throwIfCancelled(signal);
	// Before a conversation is begun for it.
	assertNotTooLong(message);
	const userId = options.userId ?? (await localOwner()).id;
	const { isChosenHere = false } = options;
	const provider = await chosenFor(userId, options.conversationId, options.provider, isChosenHere);
	const { conversation, character } = await findOrStartConversation(
		userId,
		options.conversationId,
		options.characterId
	);

	const userMessage = await storeUserMessage(conversation.id, message, provider);
	options.onStored?.(conversation.id);
	throwIfCancelled(signal);
	// Both take a while, and neither needs the other. What the tone says about somebody's safety is added to
	// the prompt below, when both are there.
	const [emotion, { systemPrompt, history, usedMemories }] = await Promise.all([
		readTone(userMessage, signal, provider),
		loadPromptContext({
			userId,
			character,
			conversation,
			message: userMessage,
			recallMemories: options.enableMemoryRetrieval !== false,
			language: options.language,
			timeZone: options.timeZone,
			provider,
			signal
		})
	]);
	const turnSafety =
		evaluateTurnSafety(message, emotion.danger) ??
		// What came through a pipe or from a file may be their own words, too. The terminal shows help for it as well.
		evaluateTurnSafety(beginningAndEnd(transientContext ?? ''));
	const inDanger = Boolean(turnSafety) || wasInDanger(history);
	throwIfCancelled(signal);
	const privacyNote = transientContext
		? `\n\n[Transient context]\nUser-provided ${transientContextLabel} context is for this response only. Do not claim it is saved, do not suggest it as a memory, and do not refer to it in later turns unless the user shares it again.`
		: '';
	const supplied = transientContext ? suppliedContext(transientContextLabel, transientContext) : '';
	const historyRecords = history.map(toHistoryRecord);

	return {
		userId,
		conversationId: conversation.id,
		conversationTitle: conversation.title,
		userMessageId: userMessage.id,
		previousMessageId: history.at(-2)?.id ?? null,
		userMessage: userMessage.content,
		emotion,
		usedMemories,
		safety: turnSafety?.safety,
		chatMessages: [
			{
				role: 'system',
				content: withSafetyGuidance(`${systemPrompt}${privacyNote}`, turnSafety, history)
			},
			...historyRecords.map((record, index) =>
				history[index].id === userMessage.id
					? { ...record, content: `${record.content}${supplied}` }
					: record
			)
		],
		historyRecords,
		provider,
		model: options.model,
		temperature: character.temperature,
		stream: options.stream !== false,
		enableWebSearch: false,
		executionContext: options.executionContext ?? DEFAULT_CHAT_EXECUTION_CONTEXT,
		replaceReplies: false,
		// The list of conversations stands open next to whoever is in the room.
		shouldGenerateConversationTitle: !inDanger && isAutomaticConversationTitle(conversation.title),
		suggestMemories:
			features.memoryExtraction &&
			options.enableMemoryExtraction !== false &&
			conversation.memoryExtractionEnabled &&
			options.doNotRemember !== true &&
			!inDanger,
		transientContext: Boolean(transientContext),
		signal
	};
}

/**
 * Runs one conversational turn. Yields `start`, then `token`/`status` events as
 * the provider streams, and exactly one terminal `done` or `error` event.
 *
 * The user's message is stored first and stays whatever happens next. The reply is
 * stored only after the stream completes; a cancelled turn stores nothing partial.
 */
export async function* runChatTurn(options: ChatTurnOptions): AsyncGenerator<ChatTurnEvent> {
	// Needs neither the provider nor the database, so no failure below can keep it from the user.
	const turnSafety = evaluateTurnSafety(options.message);
	let prepared: PreparedTurn;
	try {
		prepared = await prepareTurn(options);
	} catch (error) {
		if (isChatTurnCancelled(error, options.signal)) return;
		const failure = classifyChatTurnError(error);
		logError('chat.turn_failed', error, {
			route: 'chat',
			operation: 'prepare_reply',
			code: failure.code
		});
		yield { type: 'error', error: failure, ...(turnSafety ? { safety: turnSafety.safety } : {}) };
		return;
	}
	yield* runPreparedTurn(prepared);
}
