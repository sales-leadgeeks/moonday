import { say } from '$lib/server/messages';
import { getConfig, type MoondayConfig } from '../../config';
import { LocalOnlyError } from '../../net/outbound';
import {
	CUT_SHORT,
	createProviderError,
	fetchProvider,
	isAIProviderError,
	providerErrorFromResponse,
	readProviderJson
} from '../errors';
import type {
	AIProvider,
	ChatMessage,
	ChatStreamChunk,
	GenerateChatOptions,
	GenerateChatResult
} from '../types';
import { readLines } from './openai-compatible';

/**
 * A model on the user's own machine or network, through Ollama.
 *
 * It uses Ollama's own API and not the OpenAI-compatible one, because only this one can say how much
 * context a model gets. The default is 4,096 tokens on most machines; what does not fit is cut off without
 * a word, and with it the boundaries at the end of the system prompt or the start of the conversation.
 *
 * "Ollama" does not mean "local" by itself: it can pass a model on to its own cloud. Such models carry a
 * `remote_host`, and MOONDAY refuses them, because people choose this provider for their words to stay.
 */
type OllamaChunk = {
	/** What a model can do, such as `completion` or `vision`. */
	capabilities?: string[];
	message?: { content?: string };
	done?: boolean;
	done_reason?: string;
	error?: string;
	prompt_eval_count?: number;
	eval_count?: number;
	remote_host?: string;
	remote_model?: string;
};

/** How long an answer about a model holds. It can be replaced by another one under the same name. */
const CHECKED_FOR_MS = 60_000;

export const isRemoteModel = (model: { remote_host?: unknown; remote_model?: unknown }) =>
	Boolean(model.remote_host || model.remote_model);

export class OllamaProvider implements AIProvider {
	readonly name = 'ollama' as const;
	private readonly checked = new Map<string, { until: number; canSee: boolean }>();

	constructor(private readonly config: MoondayConfig = getConfig()) {}

	generateChat(
		options: GenerateChatOptions & { stream: true }
	): Promise<AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>>;
	generateChat(options: GenerateChatOptions & { stream?: false }): Promise<GenerateChatResult>;
	generateChat(
		options: GenerateChatOptions
	): Promise<GenerateChatResult | AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>>;
	async generateChat(
		options: GenerateChatOptions
	): Promise<GenerateChatResult | AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>> {
		const startedAt = Date.now();
		const model = options.model || this.config.ai.providers.ollama.model;
		const { canSee } = await this.inspect(model, options.signal);
		if (!canSee && options.messages.some((message) => message.images?.length)) {
			throw this.refusal(model, say.refusals.modelCannotSee(model));
		}
		const response = await this.post('chat', model, options.signal, {
			model,
			messages: options.messages.map(toRequestMessage),
			stream: Boolean(options.stream),
			// Reasoning costs a small machine minutes and is not shown anywhere.
			think: false,
			options: {
				num_ctx: this.config.ai.ollamaContextTokens,
				num_predict: options.maxTokens ?? 2048,
				temperature: options.temperature ?? 0.7
			}
		});
		const finish = (content: string, last: OllamaChunk): GenerateChatResult => ({
			content,
			provider: this.name,
			model,
			inputTokens: last.prompt_eval_count,
			outputTokens: last.eval_count,
			latencyMs: Date.now() - startedAt
		});
		if (options.stream && response.body) return this.readStream(response.body, model, finish);
		const data = await readProviderJson<OllamaChunk>(this.name, model, response);
		return finish(data.message?.content ?? '', data);
	}

	private async *readStream(
		body: ReadableStream<Uint8Array>,
		model: string,
		finish: (content: string, last: OllamaChunk) => GenerateChatResult
	): AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown> {
		let content = '';
		let last: OllamaChunk = {};
		for await (const line of readLines(body)) {
			const chunk = parseLine(line);
			if (!chunk) throw this.unavailable(model, 'The answer broke off in the middle.');
			// The status was already 200 when something went wrong in the middle.
			if (chunk.error) throw this.unavailable(model, chunk.error);
			const token = chunk.message?.content;
			if (token) {
				content += token;
				yield token;
			}
			if (chunk.done) {
				last = chunk;
				// Whether the connection ends as well is not waited for.
				break;
			}
		}
		if (!last.done) throw this.unavailable(model, 'The answer ended too early.');
		if (last.done_reason === 'length' && content) {
			content += CUT_SHORT;
			yield CUT_SHORT;
		}
		return finish(content, last);
	}

	/** Asks Ollama about the model before anything the user wrote is sent to it. */
	private async inspect(model: string, signal?: AbortSignal): Promise<{ canSee: boolean }> {
		const known = this.checked.get(model);
		if (known && known.until > Date.now()) return known;
		const response = await this.post('show', model, signal, { model });
		const about = await readProviderJson<OllamaChunk>(this.name, model, response);
		if (isRemoteModel(about)) {
			throw this.refusal(model, say.refusals.modelInCloud(model));
		}
		const found = {
			until: Date.now() + CHECKED_FOR_MS,
			canSee: Boolean(about.capabilities?.includes('vision'))
		};
		this.checked.set(model, found);
		return found;
	}

	/** Something the user or the configuration has to change; trying again would not help. */
	private refusal(model: string, advice: string) {
		return createProviderError({
			provider: this.name,
			model,
			category: 'invalid_request',
			advice
		});
	}

	private async post(
		path: 'chat' | 'show',
		model: string,
		signal: AbortSignal | undefined,
		body: Record<string, unknown>
	): Promise<Response> {
		const { baseUrl } = this.config.ai.providers.ollama;
		let response: Response;
		try {
			response = await fetchProvider(
				this.name,
				model,
				`${baseUrl}/api/${path}`,
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					signal,
					body: JSON.stringify(body)
				},
				{ mustBeLocal: true }
			);
		} catch (error) {
			if (isAIProviderError(error)) {
				throw createProviderError({
					provider: this.name,
					model,
					status: 503,
					category: 'provider_unavailable',
					advice: say.refusals.ollamaSilent(new URL(baseUrl).host),
					cause: error
				});
			}
			if (!(error instanceof LocalOnlyError)) throw error;
			throw this.refusal(
				model,
				error.host === 'a proxy' ? error.message : say.refusals.ollamaElsewhere(error.host)
			);
		}
		if (response.status === 404) {
			throw createProviderError({
				provider: this.name,
				model,
				status: 404,
				advice: say.refusals.modelMissing(model)
			});
		}
		if (!response.ok) throw await providerErrorFromResponse(this.name, model, response);
		return response;
	}

	private unavailable(model: string, detail: string) {
		return createProviderError({
			provider: this.name,
			model,
			status: 503,
			category: 'provider_unavailable',
			detail
		});
	}
}

function toRequestMessage({ role, content, images }: ChatMessage) {
	return { role, content, ...(images?.length ? { images: images.map(({ data }) => data) } : {}) };
}

function parseLine(line: string): OllamaChunk | null {
	try {
		return JSON.parse(line) as OllamaChunk;
	} catch {
		return null;
	}
}
