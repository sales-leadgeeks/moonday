import {
	assertToolRequestAllowed,
	DEFAULT_CHAT_EXECUTION_CONTEXT,
	type ExecutionContext
} from '../../capabilities';
import { getConfig, PROVIDER_API_KEY_ENV_KEYS, type MoondayConfig } from '../../config';
import { addressesFromUser } from '../../prompts/untrusted';
import { executeTool, searchToolsSpecification } from '../../tools/browser';
import {
	CUT_SHORT,
	createProviderConfigError,
	createProviderError,
	fetchProvider,
	providerErrorFromResponse,
	readProviderJson,
	providerLabel
} from '../errors';
import type {
	AIProvider,
	AIProviderName,
	ChatMessage,
	ChatStreamChunk,
	GenerateChatOptions,
	GenerateChatResult
} from '../types';

type ToolCall = { id: string; type?: string; function: { name: string; arguments: string } };

type CompletionChunk = {
	choices?: Array<{
		message?: { role?: string; content?: string | null; tool_calls?: ToolCall[] };
		delta?: { content?: string | null };
		finish_reason?: string;
	}>;
	usage?: { prompt_tokens?: number; completion_tokens?: number };
	/** Some services report a failure inside an answer that began well. */
	error?: { message?: string; code?: string | number; type?: string } | string;
};

type Usage = { inputTokens?: number; outputTokens?: number };

/** Tokens add up over the requests of one reply. A service that does not count leaves them unknown. */
function addUsage(total: Usage, usage: CompletionChunk['usage']) {
	if (!usage) return;
	total.inputTokens = (total.inputTokens ?? 0) + (usage.prompt_tokens ?? 0);
	total.outputTokens = (total.outputTokens ?? 0) + (usage.completion_tokens ?? 0);
}

/**
 * Many models think before they answer, and that counts towards the limit. With no more than a short title was asked for,
 * they would be cut off before the first word of it.
 */
const ROOM_TO_THINK = 1_000;

/** Reads a stream line by line, whatever pieces it arrives in, and lets go of it when nobody reads on. */
/** A model may still ask for something it was not offered. */
const OFFERED_TOOLS = new Set(searchToolsSpecification.map(({ function: { name } }) => name));

/** DeepSeek ends an answer like this when it runs out of capacity in the middle. */
const BROKEN_OFF = 'insufficient_system_resource';

export async function* readLines(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
	const reader = body.getReader();
	const decoder = new TextDecoder();
	let buffer = '';
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			buffer += decoder.decode(value, { stream: true });
			const lines = buffer.split(/\r?\n/);
			buffer = lines.pop() ?? '';
			for (const line of lines) if (line.trim()) yield line.trim();
		}
		if (buffer.trim()) yield buffer.trim();
	} finally {
		// The service may already have closed the stream.
		await reader.cancel().catch(() => {});
		reader.releaseLock();
	}
}

function parse(json: string): CompletionChunk | null {
	try {
		return JSON.parse(json) as CompletionChunk;
	} catch {
		// Not every line is for us.
		return null;
	}
}

/**
 * A service that speaks the OpenAI chat completions protocol. What differs between them is their name and
 * address, how they take media, and how they search the web.
 */
export abstract class OpenAICompatibleProvider implements AIProvider {
	abstract readonly name: AIProviderName;
	/** Whether web research goes through the tools of `tools/browser.ts`. */
	protected readonly usesSearchTools: boolean = false;

	constructor(protected readonly config: MoondayConfig = getConfig()) {}

	/** Fields that only this service, or this model of it, knows. */
	protected extraFields(options: GenerateChatOptions, model: string): Record<string, unknown> {
		void [options, model];
		return {};
	}

	/** A message the way this service takes it. Media goes only where it is understood. */
	protected toRequestMessage(message: ChatMessage): Record<string, unknown> {
		const { role, content, name, tool_call_id, tool_calls } = message;
		return { role, content, name, tool_call_id, tool_calls };
	}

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
		if (options.enableWebSearch) {
			assertToolRequestAllowed(options.executionContext ?? DEFAULT_CHAT_EXECUTION_CONTEXT, {
				requiredCapabilities: ['browser']
			});
		}
		const startedAt = Date.now();
		const model = options.model || this.config.ai.providers[this.name].model;
		const usage: Usage = {};
		const finish = (content: string): GenerateChatResult => ({
			content,
			provider: this.name,
			model,
			...usage,
			latencyMs: Date.now() - startedAt
		});

		// With tools the first answer may be a request to search, so it is read as a whole.
		if (options.enableWebSearch && this.usesSearchTools) {
			const first = await this.request(options, model, options.messages, {
				tools: searchToolsSpecification
			});
			const data = await readProviderJson<CompletionChunk>(this.name, model, first);
			addUsage(usage, data.usage);
			const { message, finish_reason } = data.choices?.[0] ?? {};
			const calls = finish_reason === 'tool_calls' ? (message?.tool_calls ?? []) : [];
			const research = () => this.research(options, message?.content ?? '', calls);

			if (options.stream) {
				return calls.length > 0
					? this.streamAfterResearch(options, model, research, usage, finish)
					: this.streamWhole(message?.content ?? '', finish);
			}
			if (calls.length === 0) return finish(message?.content ?? '');
			const second = await this.request(options, model, await research());
			return finish(await this.readWhole(second, model, usage, options));
		}

		if (options.stream) {
			const response = await this.request(options, model, options.messages, { stream: true });
			return this.readStream(this.bodyOf(response, model), model, usage, finish);
		}
		return finish(
			await this.readWhole(
				await this.request(options, model, options.messages),
				model,
				usage,
				options
			)
		);
	}

	private async request(
		options: GenerateChatOptions,
		model: string,
		messages: ChatMessage[],
		{ stream = false, tools }: { stream?: boolean; tools?: unknown } = {}
	): Promise<Response> {
		const { apiKey, baseUrl } = this.config.ai.providers[this.name];
		if (!apiKey)
			throw createProviderConfigError(this.name, PROVIDER_API_KEY_ENV_KEYS[this.name][0]);
		const response = await fetchProvider(this.name, model, `${baseUrl}/chat/completions`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
			signal: options.signal,
			body: JSON.stringify({
				model,
				messages: messages.map((message) => this.toRequestMessage(message)),
				temperature: options.temperature ?? 0.7,
				max_tokens: options.maxTokens ? options.maxTokens + ROOM_TO_THINK : 2048,
				...(stream ? { stream: true, stream_options: { include_usage: true } } : {}),
				...(tools ? { tools } : {}),
				...this.extraFields(options, model)
			})
		});
		if (!response.ok) throw await providerErrorFromResponse(this.name, model, response);
		return response;
	}

	private bodyOf(response: Response, model: string): ReadableStream<Uint8Array> {
		if (response.body) return response.body;
		throw createProviderError({
			provider: this.name,
			model,
			status: 503,
			category: 'provider_unavailable',
			message: `${providerLabel(this.name)} returned a response without a readable stream.`
		});
	}

	private async readWhole(
		response: Response,
		model: string,
		usage: Usage,
		{ executionContext = DEFAULT_CHAT_EXECUTION_CONTEXT }: GenerateChatOptions
	): Promise<string> {
		const data = await readProviderJson<CompletionChunk>(this.name, model, response);
		if (data.error) throw this.brokenOff(model, data.error);
		if (data.choices?.[0]?.finish_reason === BROKEN_OFF) {
			throw this.brokenOff(model, 'The answer ended too early.');
		}
		addUsage(usage, data.usage);
		const message = data.choices?.[0]?.message;
		// No tool was offered with this request. One that is asked for all the same is refused, not run.
		if (message?.tool_calls?.length) {
			assertToolRequestAllowed(executionContext, { requiredCapabilities: ['browser'] });
		}
		return message?.content ?? '';
	}

	private async *readStream(
		body: ReadableStream<Uint8Array>,
		model: string,
		usage: Usage,
		finish: (content: string) => GenerateChatResult
	): AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown> {
		let content = '';
		let isComplete = false;
		let reason: string | null | undefined;
		for await (const line of readLines(body)) {
			if (!line.startsWith('data:')) continue;
			if (line.slice(5).trim() === '[DONE]') {
				isComplete = true;
				// Something in between may keep the connection open for ever.
				break;
			}
			const chunk = parse(line.slice(5));
			if (chunk?.error) throw this.brokenOff(model, chunk.error);
			reason = chunk?.choices?.[0]?.finish_reason ?? reason;
			const token = chunk?.choices?.[0]?.delta?.content;
			if (token) {
				content += token;
				yield token;
			}
			addUsage(usage, chunk?.usage);
		}
		// Half an answer must not pass for a whole one: it would be stored, and replace a good one.
		if (!(isComplete || reason) || reason === BROKEN_OFF) {
			throw this.brokenOff(model, 'The answer ended too early.');
		}
		// Too long, or stopped by the service's own filter: whoever reads it sees that there was more to come.
		if ((reason === 'length' || reason === 'content_filter') && content) {
			content += CUT_SHORT;
			yield CUT_SHORT;
		}
		return finish(content);
	}

	private brokenOff(model: string, error: NonNullable<CompletionChunk['error']>) {
		const { message, code, type } = typeof error === 'string' ? { message: error } : error;
		const isRateLimit = /rate.?limit|429/i.test(`${code ?? ''} ${type ?? ''}`);
		return createProviderError({
			provider: this.name,
			model,
			category: isRateLimit ? 'rate_limit' : 'provider_unavailable',
			detail: message
		});
	}

	/** An answer that came in one piece, passed on in words so that it reads like any other. */
	private async *streamWhole(
		content: string,
		finish: (content: string) => GenerateChatResult
	): AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown> {
		for (const word of content.match(/\S+\s*|\s+/g) ?? []) {
			yield word;
			await new Promise((resolve) => setTimeout(resolve, 10));
		}
		return finish(content);
	}

	private async *streamAfterResearch(
		options: GenerateChatOptions,
		model: string,
		research: () => Promise<ChatMessage[]>,
		usage: Usage,
		finish: (content: string) => GenerateChatResult
	): AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown> {
		yield { type: 'status', message: 'Cross-checking data on the web...' };
		const response = await this.request(options, model, await research(), { stream: true });
		return yield* this.readStream(this.bodyOf(response, model), model, usage, finish);
	}

	/** Runs the searches the model asked for. Returns the conversation with their results in it. */
	private async research(
		options: GenerateChatOptions,
		content: string,
		calls: ToolCall[]
	): Promise<ChatMessage[]> {
		const context: ExecutionContext = options.executionContext ?? DEFAULT_CHAT_EXECUTION_CONTEXT;
		const messages: ChatMessage[] = [
			...options.messages,
			{ role: 'assistant', content, tool_calls: calls }
		];
		for (const { id, function: tool } of calls) {
			assertToolRequestAllowed(context, { requiredCapabilities: ['browser'] });
			const run = async () => {
				let args: unknown;
				try {
					args = JSON.parse(tool.arguments);
				} catch {
					return '[System: The arguments were not readable. Answer without this.]';
				}
				return executeTool(tool.name, args, context, addressesFromUser(options.messages));
			};
			const content = OFFERED_TOOLS.has(tool.name)
				? await run()
				: '[System: There is no such tool. Answer without it.]';
			messages.push({ role: 'tool', tool_call_id: id, name: tool.name, content });
		}
		return messages;
	}
}
