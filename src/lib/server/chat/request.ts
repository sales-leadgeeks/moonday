import { say } from '$lib/server/messages';
import { z } from 'zod';
import { MAX_MESSAGE_LENGTH } from '../../chat/composer';
import { LOCAL_PROVIDER, PROVIDER_NAMES } from '../../config/provider-defaults';
import type { AIProviderName } from '../ai/types';
import type { MoondayConfig } from '../config';
import { ApiError } from '../http/errors';
import { timeZoneSchema } from '../http/schemas';
import { CO_VIEWER_MODES } from '../../types/co-viewer';

/** Images and video arrive base64-encoded inside the JSON body and are never persisted. */
export const MAX_CHAT_BODY_BYTES = 9 * 1024 * 1024;

export const chatRequestSchema = z
	.object({
		conversationId: z.uuid().optional(),
		message: z
			.string()
			.trim()
			.min(1, { error: () => say.refusals.messageEmpty })
			.max(MAX_MESSAGE_LENGTH, { error: () => say.refusals.messageTooLong }),
		characterId: z.string().trim().min(1).max(100).optional(),
		provider: z.enum(PROVIDER_NAMES).optional(),
		/** That one was chosen in this very conversation, and not for whatever is said anywhere. */
		isChosenHere: z.boolean().default(false),
		stream: z.boolean().default(true),
		/** What the browser calls this reply, to be able to stop it (`/api/chat/stop`). */
		replyId: z.uuid().optional(),
		/** Another reply to this message of the user, their newest one. */
		rerollId: z.uuid().optional(),
		editId: z.uuid().optional(),
		/**
		 * An edit deletes what comes after the message: these, which are on the screen of whoever asks, or `null` when they
		 * were told that there are more. Anything else they have never seen, so then nothing is changed.
		 */
		replaces: z.array(z.uuid()).max(1_000).nullable().optional(),
		enableWebSearch: z.boolean().default(false),
		enableMemoryExtraction: z.boolean().optional(),
		doNotRemember: z.boolean().optional(),
		coViewerMode: z.enum(CO_VIEWER_MODES).optional(),
		images: z
			.array(
				z.object({
					name: z.string().trim().min(1).max(255),
					mediaType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
					dataUrl: z.string().startsWith('data:image/').max(4_200_000)
				})
			)
			.max(2)
			.default([]),
		videos: z
			.array(
				z.object({
					name: z.string().trim().min(1).max(255),
					mediaType: z.enum(['video/mp4', 'video/webm', 'video/quicktime']),
					dataUrl: z.string().startsWith('data:video/').max(8_500_000)
				})
			)
			.max(1)
			.default([]),
		urlContext: z
			.object({
				url: z.url().max(2048),
				title: z.string().max(500),
				content: z.string().max(5000)
			})
			.optional(),
		language: z.enum(['auto', 'en', 'id']).optional(),
		timeZone: timeZoneSchema
	})
	.refine(({ editId, replaces }) => !editId || replaces !== undefined, {
		path: ['replaces'],
		error: () => say.refusals.conversationMovedOn
	});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

/** Plain text goes through the turn service the terminal uses; everything else is web-only. */
export function isOrdinaryTurn(request: ChatRequest): boolean {
	return !(
		request.editId ||
		request.rerollId ||
		request.enableWebSearch ||
		request.coViewerMode ||
		request.images.length ||
		request.videos.length ||
		request.urlContext
	);
}

/**
 * Who answers this request, or `undefined` to leave it to the router. Media goes to a service that
 * understands it, unless the user's words were to stay with the local model: then all of it stays there.
 */
export function providerFor(
	request: ChatRequest,
	config: MoondayConfig
): AIProviderName | undefined {
	const chosen = config.localOnly
		? LOCAL_PROVIDER
		: (request.provider ?? config.ai.defaultProvider);
	if (chosen === LOCAL_PROVIDER) return LOCAL_PROVIDER;
	if (request.videos.length) return 'kiwi';
	if (request.images.length) {
		const { claude, kiwi } = config.ai.providers;
		return chosen === 'kiwi' || (kiwi.enabled && !claude.enabled) ? 'kiwi' : 'claude';
	}
	return request.provider;
}

/** Where everything usually stays on this machine, nothing goes to a service that nobody chose. */
const isUnchosen = (request: ChatRequest, config: MoondayConfig, provider: AIProviderName) =>
	config.ai.defaultProvider === LOCAL_PROVIDER &&
	provider !== LOCAL_PROVIDER &&
	provider !== request.provider;

/** Refuses media up front when nobody who may see it can look at it. */
export function assertMediaSupported(request: ChatRequest, config: MoondayConfig): void {
	if (!request.videos.length && !request.images.length) return;
	const provider = providerFor(request, config)!;
	const kind = request.videos.length ? 'Video' : 'Image';
	const refuse = (message: string) => {
		throw new ApiError(503, `${kind.toUpperCase()}_CONTEXT_UNAVAILABLE`, message);
	};
	if (provider === LOCAL_PROVIDER) {
		// Whether the model can see pictures is its own to say.
		if (request.videos.length) refuse(say.refusals.localNoVideo);
		return;
	}
	if (isUnchosen(request, config, provider)) refuse(say.refusals.chooseForMedia);
	if (config.ai.providers[provider].enabled) return;
	refuse(provider === 'kiwi' ? say.refusals.mediaNeedsKiwi : say.refusals.imageNeedsClaude);
}
