import { z } from 'zod';
import type { MoondayConfig } from '../config';
import { ApiError } from '../http/errors';
import { CO_VIEWER_MODES } from '../../types/co-viewer';

/** Images and video arrive base64-encoded inside the JSON body and are never persisted. */
export const MAX_CHAT_BODY_BYTES = 9 * 1024 * 1024;

export const chatRequestSchema = z.object({
	conversationId: z.uuid().optional(),
	message: z.string().trim().min(1, 'Message cannot be empty').max(5000, 'Message is too long'),
	characterId: z.string().trim().min(1).max(100).optional(),
	provider: z.enum(['deepseek', 'claude', 'groq', 'kiwi']).optional(),
	stream: z.boolean().default(true),
	reroll: z.boolean().default(false),
	editId: z.uuid().optional(),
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
	language: z.enum(['auto', 'en', 'id']).optional()
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

/** Plain text goes through the turn service the terminal uses; everything else is web-only. */
export function isOrdinaryTurn(request: ChatRequest): boolean {
	return !(
		request.editId ||
		request.reroll ||
		request.enableWebSearch ||
		request.coViewerMode ||
		request.images.length ||
		request.videos.length ||
		request.urlContext
	);
}

/** Refuses media up front when no configured provider can look at it. */
export function assertMediaSupported(request: ChatRequest, config: MoondayConfig): void {
	const { kiwi, claude } = config.ai.providers;
	if (request.videos.length && !kiwi.apiKey) {
		throw new ApiError(
			503,
			'VIDEO_CONTEXT_UNAVAILABLE',
			'Video context requires a Kiwi LLM API key. Add KIWI_API_KEY to your environment.'
		);
	}
	if (!request.images.length) return;
	if (request.provider === 'kiwi' && !kiwi.apiKey) {
		throw new ApiError(
			503,
			'IMAGE_CONTEXT_UNAVAILABLE',
			'Image context with Kiwi LLM requires KIWI_API_KEY in your environment.'
		);
	}
	if (request.provider !== 'kiwi' && !claude.apiKey) {
		throw new ApiError(
			503,
			'IMAGE_CONTEXT_UNAVAILABLE',
			'Image context requires an Anthropic API key. You can still describe the image in text.'
		);
	}
}
