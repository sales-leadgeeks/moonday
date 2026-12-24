import { DEFAULT_PROVIDER_BASE_URLS, DEFAULT_PROVIDER_MODELS } from '../../config';
import type { ChatMessage, GenerateChatOptions } from '../types';
import { OpenAICompatibleProvider } from './openai-compatible';

export const DEFAULT_KIWI_BASE_URL = DEFAULT_PROVIDER_BASE_URLS.kiwi;
export const DEFAULT_KIWI_MODEL = DEFAULT_PROVIDER_MODELS.kiwi;

/** Takes photos and videos next to the text, and searches the web by itself when asked to. */
export class KiwiProvider extends OpenAICompatibleProvider {
	readonly name = 'kiwi' as const;

	protected override extraFields({ enableWebSearch }: GenerateChatOptions) {
		return enableWebSearch ? { web_search: true } : {};
	}

	protected override toRequestMessage(message: ChatMessage): Record<string, unknown> {
		const { images = [], videos = [] } = message;
		const plain = super.toRequestMessage(message);
		if (images.length + videos.length === 0) return plain;
		const address = ({ mediaType, data }: { mediaType: string; data: string }) =>
			`data:${mediaType};base64,${data}`;
		return {
			...plain,
			content: [
				{ type: 'text', text: message.content },
				...images.map((image) => ({ type: 'image_url', image_url: { url: address(image) } })),
				...videos.map((video) => ({
					type: 'video_url',
					video_url: { url: address(video), fps: 2 }
				}))
			]
		};
	}
}
