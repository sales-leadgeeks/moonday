import { getConfig, type MoondayConfig } from '../../config';
import type { AIProvider, GenerateChatOptions, GenerateChatResult } from '../types';
import { readLines } from './openai-compatible';
import {
	createProviderConfigError,
	createProviderError,
	fetchProvider,
	providerErrorFromResponse
} from '../errors';

type StreamEvent = {
	type?: string;
	message?: { usage?: { input_tokens?: number } };
	delta?: { text?: string };
	usage?: { output_tokens?: number };
	error?: { type?: string; message?: string };
};

function parseEvent(json: string): StreamEvent | null {
	try {
		return JSON.parse(json) as StreamEvent;
	} catch {
		// Not every line is for us.
		return null;
	}
}

export class ClaudeProvider implements AIProvider {
	name = 'claude' as const;

	constructor(private readonly config: MoondayConfig = getConfig()) {}

	generateChat(
		options: GenerateChatOptions & { stream: true }
	): Promise<AsyncGenerator<string, GenerateChatResult, unknown>>;
	generateChat(options: GenerateChatOptions & { stream?: false }): Promise<GenerateChatResult>;
	generateChat(
		options: GenerateChatOptions
	): Promise<GenerateChatResult | AsyncGenerator<string, GenerateChatResult, unknown>>;
	async generateChat(
		options: GenerateChatOptions
	): Promise<GenerateChatResult | AsyncGenerator<string, GenerateChatResult, unknown>> {
		const providerConfig = this.config.ai.providers.claude;
		const apiKey = providerConfig.apiKey;
		if (!apiKey) {
			throw createProviderConfigError('claude', 'ANTHROPIC_API_KEY');
		}

		const model = options.model || providerConfig.model;

		// Claude API requires system prompt as a separate field, not in messages array
		const systemMessage = options.messages.find((m) => m.role === 'system');
		const apiMessages = options.messages
			.filter((m) => m.role !== 'system')
			.map((m) => ({
				role: m.role as 'user' | 'assistant',
				content: m.images?.length
					? [
							...m.images.map((image) => ({
								type: 'image' as const,
								source: { type: 'base64' as const, media_type: image.mediaType, data: image.data }
							})),
							{ type: 'text' as const, text: m.content }
						]
					: m.content
			}));

		const startTime = Date.now();

		if (options.stream) {
			const response = await fetchProvider(
				'claude',
				model,
				`${providerConfig.baseUrl}/v1/messages`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'x-api-key': apiKey,
						'anthropic-version': '2023-06-01'
					},
					signal: options.signal,
					body: JSON.stringify({
						model,
						messages: apiMessages,
						system: systemMessage?.content,
						temperature: options.temperature ?? 0.7,
						max_tokens: options.maxTokens ?? 4096,
						stream: true
					})
				}
			);

			if (!response.ok) {
				throw await providerErrorFromResponse('claude', model, response);
			}

			if (!response.body) {
				throw createProviderError({
					provider: 'claude',
					model,
					status: 503,
					category: 'provider_unavailable',
					message: 'Claude returned a response without a readable stream.'
				});
			}
			return this.readStream(response.body, model, startTime);
		}

		const response = await fetchProvider('claude', model, `${providerConfig.baseUrl}/v1/messages`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'x-api-key': apiKey,
				'anthropic-version': '2023-06-01'
			},
			signal: options.signal,
			body: JSON.stringify({
				model,
				messages: apiMessages,
				system: systemMessage?.content,
				temperature: options.temperature ?? 0.7,
				max_tokens: options.maxTokens ?? 4096
			})
		});

		if (!response.ok) {
			throw await providerErrorFromResponse('claude', model, response);
		}

		const data = (await response.json()) as {
			content?: Array<{ text: string }>;
			usage?: { input_tokens?: number; output_tokens?: number };
		};
		const latencyMs = Date.now() - startTime;
		const content = data.content?.[0]?.text || '';

		return {
			content,
			provider: 'claude',
			model,
			inputTokens: data.usage?.input_tokens,
			outputTokens: data.usage?.output_tokens,
			latencyMs
		};
	}

	private async *readStream(
		body: ReadableStream<Uint8Array>,
		model: string,
		startTime: number
	): AsyncGenerator<string, GenerateChatResult, unknown> {
		let content = '';
		let inputTokens: number | undefined;
		let outputTokens: number | undefined;
		let isComplete = false;
		for await (const line of readLines(body)) {
			if (!line.startsWith('data:')) continue;
			const event = parseEvent(line.slice(5));
			switch (event?.type) {
				case 'message_start':
					inputTokens = event.message?.usage?.input_tokens;
					break;
				case 'content_block_delta':
					if (event.delta?.text) {
						content += event.delta.text;
						yield event.delta.text;
					}
					break;
				case 'message_delta':
					outputTokens = event.usage?.output_tokens ?? outputTokens;
					break;
				case 'message_stop':
					isComplete = true;
					break;
				case 'error':
					throw createProviderError({
						provider: 'claude',
						model,
						category:
							event.error?.type === 'rate_limit_error' ? 'rate_limit' : 'provider_unavailable',
						detail: `${event.error?.type}: ${event.error?.message}`
					});
			}
		}
		// Half an answer must not pass for a whole one: it would be stored, and replace a good one.
		if (!isComplete) {
			throw createProviderError({
				provider: 'claude',
				model,
				category: 'provider_unavailable',
				detail: 'The answer ended too early.'
			});
		}
		return {
			content,
			provider: 'claude',
			model,
			inputTokens,
			outputTokens,
			latencyMs: Date.now() - startTime
		};
	}
}
