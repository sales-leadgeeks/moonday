import type { CoViewerMode } from '$lib/types/co-viewer';
import { RESPONSE_FEEDBACK_TYPES, type ResponseFeedbackType } from '$lib/types/feedback';
import type { MemoryType } from '$lib/types/memory';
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
	 * Set on a user message when the server's crisis check flagged it; the bubble
	 * shows a support card. Session-only: never persisted, gone after a reload.
	 */
	safety?: MessageSafety;
	status?: string;
	/**
	 * Set on a user message that never reached the server. It stays on screen so nothing the user
	 * wrote is lost, and can be sent again. Session-only.
	 */
	unsent?: boolean;
	/**
	 * Set on an assistant reply whose stream ended without `done` (an `error` event,
	 * a read failure or an early end) after some text arrived. Session-only; cleared
	 * when the reply is streamed again.
	 */
	interrupted?: boolean;
	/** Set together with `interrupted` when the user stopped the reply themselves. */
	stopped?: boolean;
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
	/** Called once the server accepts the request (2xx), before the reply streams. */
	onAccepted?: () => void;
}

export interface MessageSafety {
	category: 'self' | 'others';
	language: 'en' | 'id';
}

export interface Conversation {
	id: string;
	title: string;
	activeCharacterId: string;
	/** UI-facing tone; the persisted character ID is a database UUID. */
	characterTone?: string;
	summary?: string;
	memoryExtractionEnabled?: boolean;
	lastEmotionLabel?: string;
	lastMoodScore?: number;
	createdAt: string;
	updatedAt: string;
}

export interface UsedMemoryContext {
	id: string;
	title: string;
	type: string;
}

export interface PendingMemory {
	type: MemoryType;
	title: string;
	content: string;
	importance: number;
	confidence: number;
	sourceConversationId: string;
	sourceMessageId: string;
}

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
