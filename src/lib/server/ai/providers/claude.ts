import { getConfig, type MoondayConfig } from '../../config';
import type { AIProvider, GenerateChatOptions, GenerateChatResult } from '../types';
import { readLines } from './openai-compatible';
import {
	CUT_SHORT,
	createProviderConfigError,
	createProviderError,
	fetchProvider,
	providerErrorFromResponse,
	readProviderJson
} from '../errors';

type StreamEvent = {
	type?: string;
	message?: { usage?: { input_tokens?: number } };
	delta?: { text?: string; stop_reason?: string };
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

/** Up to 4.5 a model does not know `effort`. The later ones do, and most of them think without being told to. */
const knowsEffort = (model: string) =>
	!/^claude-(?:[23]|instant|\w+-4(?:-[0-5])?(?:-\d{8})?$)/.test(model);
/** What it thinks counts towards `max_tokens`; without room for that, nothing is left for the answer. */
const ROOM_TO_THINK = 8_000;

/**
 * A character's `temperature` stays out: the later models refuse a request that names one. The system prompt has a field
 * of its own, and the first message has to be the user's.
 */
function requestBody(
	model: string,
	{ messages, maxTokens = 4096, task, stream }: GenerateChatOptions
) {
	const system = messages.filter(({ role }) => role === 'system').map(({ content }) => content);
	const said = messages
		.filter(({ role }) => role !== 'system')
		.map(({ role, content, images = [] }) => ({
			role: role as 'user' | 'assistant',
			content: images.length
				? [
						...images.map(({ mediaType, data }) => ({
							type: 'image' as const,
							source: { type: 'base64' as const, media_type: mediaType, data }
						})),
						{ type: 'text' as const, text: content }
					]
				: content
		}));
	// Every conversation begins with a greeting, and a recap may end right before a reply.
	if (said[0]?.role === 'assistant') said.unshift({ role: 'user', content: '[You speak first.]' });
	return {
		model,
		messages: said,
		...(system.length ? { system: system.join('\n\n') } : {}),
		...(knowsEffort(model)
			? {
					max_tokens: maxTokens + ROOM_TO_THINK,
					// Somebody is waiting. A look back at a day may take longer.
					output_config: { effort: task === 'reflection_deep' ? 'medium' : 'low' }
				}
			: { max_tokens: maxTokens }),
		...(stream ? { stream: true } : {})
	};
}

/** The service answers with 200 and says that it will not. What it said until then is no answer. */
const declined = (model: string) =>
	createProviderError({
		provider: 'claude',
		model,
		category: 'provider_unavailable',
		detail: 'The model declined to answer.'
	});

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
		const startTime = Date.now();
		const response = await fetchProvider('claude', model, `${providerConfig.baseUrl}/v1/messages`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'x-api-key': apiKey,
				'anthropic-version': '2023-06-01'
			},
			signal: options.signal,
			body: JSON.stringify(requestBody(model, options))
		});
		if (!response.ok) throw await providerErrorFromResponse('claude', model, response);

		if (options.stream) {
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

		const data = await readProviderJson<{
			content?: Array<{ type: string; text?: string }>;
			stop_reason?: string;
			usage?: { input_tokens?: number; output_tokens?: number };
		}>('claude', model, response);
		if (data.stop_reason === 'refusal') throw declined(model);
		return {
			// What it thought comes first, in blocks of its own.
			content: (data.content ?? [])
				.flatMap(({ type, text }) => (type === 'text' && text ? [text] : []))
				.join(''),
			provider: 'claude',
			model,
			inputTokens: data.usage?.input_tokens,
			outputTokens: data.usage?.output_tokens,
			latencyMs: Date.now() - startTime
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
		events: for await (const line of readLines(body)) {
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
					if (event.delta?.stop_reason === 'refusal') throw declined(model);
					if (event.delta?.stop_reason === 'max_tokens' && content) {
						content += CUT_SHORT;
						yield CUT_SHORT;
					}
					outputTokens = event.usage?.output_tokens ?? outputTokens;
					break;
				case 'message_stop':
					isComplete = true;
					// Whether the connection ends as well is not waited for.
					break events;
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
