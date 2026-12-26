import type { Support } from '$lib/safety/card';
import type { CoViewerMode } from '$lib/types/co-viewer';
import { RESPONSE_FEEDBACK_TYPES, type ResponseFeedbackType } from '$lib/types/feedback';
import type { MemorySuggestion } from '$lib/types/memory';
import type { ImageAttachment, UrlContext, VideoAttachment } from '$lib/types/multimodal';
import type { SharedContextItem } from './shared-context';

export interface ChatMessage {
	id: string;
	role: 'user' | 'assistant' | 'system';
	content: string;
	/** True once this message has a durable database ID. */
	persisted?: boolean;
	emotionLabel?: string;
	moodScore?: number;
	/** Classifier confidence for `emotionLabel` (stored with the message; absent on legacy rows). */
	emotionConfidence?: number;
	/**
	 * What the AI service noticed about somebody's safety (see `safety/support.ts`, which finds the plain
	 * cases without it). Session-only: never stored.
	 */
	safety?: Support;
	/** Its row on the screen, which stays when the server gives the reply its ID. Session-only. */
	key?: string;
	status?: string;
	/**
	 * Set on a user message that never reached the server. It stays on screen so nothing the user
	 * wrote is lost, and can be sent again. Session-only.
	 */
	unsent?: boolean;
	/**
	 * Set together with `unsent` when nobody knows whether the request arrived: no answer came, not even a
	 * refusal. The server is asked before the message is sent again.
	 */
	mayHaveArrived?: boolean;
	/**
	 * Set on an assistant reply whose stream ended without `done` (an `error` event,
	 * a read failure or an early end) after some text arrived. Session-only; cleared
	 * when the reply is streamed again.
	 */
	interrupted?: boolean;
	/** Set together with `interrupted` when the user stopped the reply themselves. */
	stopped?: boolean;
	/** The whole reply this was to replace. The server still has it. */
	replaced?: ChatMessage;
	/**
	 * Set on a local user message sent with "do not remember", so a retry of an
	 * interrupted reply keeps the choice. Session-only: never persisted.
	 */
	doNotRemember?: boolean;
	/**
	 * Set on a local user message sent with transient images, a video or a link
	 * preview, so the bubble can say they were shared for this reply only.
	 * Session-only: never persisted, never on assistant messages, and absent on
	 * messages loaded from the server.
	 */
	sharedContext?: SharedContextItem[];
	/** Something was attached before the page was closed, and is gone. */
	hasLostContext?: boolean;
	/** The user's saved rating for an assistant reply; loaded with the message page. */
	feedbackType?: ResponseFeedbackType | null;
	createdAt: string;
}

export interface SendMessageOptions {
	doNotRemember?: boolean;
	coViewerMode?: CoViewerMode;
	images?: ImageAttachment[];
	videos?: VideoAttachment[];
	urlContext?: UrlContext;
	/** Called once the message stands in its conversation and is kept there, whatever happens next. */
	onTaken?: (conversationId: string) => void;
	/** Called once the server accepts the request (2xx), before the reply streams. */
	onAccepted?: () => void;
}

export interface Conversation {
	id: string;
	title: string;
	activeCharacterId: string;
	/** The key of a built-in character or the ID of the user's own; `activeCharacterId` is a database row. */
	characterKey?: string;
	/** Meant for the model on MOONDAY's own machine, which goes on answering until somebody else is chosen. */
	isKeptLocal?: boolean;
	summary?: string;
	memoryExtractionEnabled?: boolean;
	lastEmotionLabel?: string;
	lastMoodScore?: number;
	/** The beginning of its last message, for the list. */
	preview?: string | null;
	/** There is one, and it is not for whoever looks over somebody's shoulder. */
	isPreviewHidden?: boolean;
	createdAt: string;
	updatedAt: string;
}

export type PendingMemory = MemorySuggestion & {
	sourceConversationId: string;
	sourceMessageId: string;
	/** Which reply was being written when it came. */
	arrivedIn?: number;
};

export interface ConversationArtifacts {
	summary: string;
	actionItems: string[];
}

/** A message as `/api/conversations` sends it: a missing confidence or rating is `null`. */
export type ServerMessage = Omit<ChatMessage, 'emotionConfidence' | 'feedbackType'> & {
	emotionConfidence?: number | null;
	feedbackType?: string | null;
};

function isResponseFeedbackType(value: unknown): value is ResponseFeedbackType {
	return (
		typeof value === 'string' && (RESPONSE_FEEDBACK_TYPES as readonly string[]).includes(value)
	);
}

/** Maps a stored message to the client shape, where "missing" is `undefined`. */
export function toClientMessage(message: ServerMessage): ChatMessage {
	// `sharedContext` is session-only; drop it even if a payload ever carried one.
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const { emotionConfidence, feedbackType, sharedContext, ...rest } = message;
	return {
		...rest,
		...(typeof emotionConfidence === 'number' ? { emotionConfidence } : {}),
		...(isResponseFeedbackType(feedbackType) ? { feedbackType } : {}),
		persisted: true
	};
}
