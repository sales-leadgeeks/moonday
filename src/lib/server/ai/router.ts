import {
	DEFAULT_PROVIDER_MODELS,
	getConfig,
	PROVIDER_FALLBACK_ORDER,
	validateModelIdentifier,
	type MoondayConfig
} from '../config';
import {
	DEFAULT_CHAT_EXECUTION_CONTEXT,
	assertToolRequestAllowed,
	type ExecutionContext
} from '../capabilities';
import { observeStream, trackAttempt, type AttemptListener } from './attempts';
import { goOnReading, startDeadline } from './deadline';
import { createProviderError, isAIProviderError, normalizeProviderError } from './errors';
import { LOCAL_PROVIDER } from '../../config/provider-defaults';
import { runInBackground } from '../background';
import { say } from '../messages';
import { logWarn } from '../logging';
import { ClaudeProvider } from './providers/claude';
import { DeepSeekProvider } from './providers/deepseek';
import { FakeProvider } from './providers/fake';
import { GroqProvider } from './providers/groq';
import { KiwiProvider } from './providers/kiwi';
import { OllamaProvider } from './providers/ollama';
import type {
	AIProvider,
	AIProviderName,
	GenerateChatOptions,
	GenerateChatResult,
	ChatStreamChunk,
	RoutingTaskType
} from './types';

export type { RoutingTaskType } from './types';

export class AIRouter {
	private providers: Record<AIProviderName, AIProvider>;
	private routes: Record<RoutingTaskType, { provider: AIProviderName; model: string }>;
	private config: MoondayConfig;

	constructor(
		customRoutes?: Partial<Record<RoutingTaskType, { provider: AIProviderName; model: string }>>,
		config: MoondayConfig = getConfig(),
		private readonly onAttempt?: AttemptListener
	) {
		this.config = config;
		this.providers = config.ai.fake
			? {
					claude: new FakeProvider('claude'),
					deepseek: new FakeProvider('deepseek'),
					groq: new FakeProvider('groq'),
					kiwi: new FakeProvider('kiwi'),
					ollama: new FakeProvider('ollama')
				}
			: {
					claude: new ClaudeProvider(config),
					deepseek: new DeepSeekProvider(config),
					groq: new GroqProvider(config),
					kiwi: new KiwiProvider(config),
					ollama: new OllamaProvider(config)
				};

		// Whoever makes the local model their default wants their words to stay, the deeper ones above all.
		const deeperProvider: AIProviderName =
			config.ai.defaultProvider === LOCAL_PROVIDER ? LOCAL_PROVIDER : 'claude';
		const deeper = {
			provider: deeperProvider,
			model: config.ai.providers[deeperProvider].model
		};
		this.routes = {
			daily_chat: { provider: config.ai.defaultProvider, model: config.ai.defaultModel },
			conversation_title: { provider: config.ai.defaultProvider, model: config.ai.defaultModel },
			conversation_summary: {
				provider: config.ai.defaultProvider,
				model: config.ai.defaultModel
			},
			memory_extract: { provider: config.ai.defaultProvider, model: config.ai.defaultModel },
			reflection_deep: deeper,
			emotional_reason: deeper,
			fallback: { provider: config.ai.defaultProvider, model: config.ai.defaultModel }
		};

		if (customRoutes) {
			for (const key of Object.keys(customRoutes) as RoutingTaskType[]) {
				if (customRoutes[key]) {
					this.routes[key] = customRoutes[key]!;
				}
			}
		}
	}

	route(taskType: RoutingTaskType): { provider: AIProviderName; model: string } {
		const r = this.routes[taskType] || this.routes['fallback'];
		return { ...r };
	}

	updateRoute(
		taskType: RoutingTaskType,
		config: { provider: AIProviderName; model: string }
	): void {
		this.routes[taskType] = config;
	}

	getProviderForTask(taskType: RoutingTaskType): AIProvider {
		const config = this.route(taskType);
		let providerName = config.provider;

		if (!this.isProviderAvailable(providerName)) {
			const fallback = PROVIDER_FALLBACK_ORDER.find((provider) =>
				this.isProviderAvailable(provider)
			);
			if (fallback) {
				providerName = fallback;
			}
		}

		return this.providers[providerName];
	}

	isProviderAvailable(name: AIProviderName): boolean {
		return Boolean(this.config.ai.providers[name]?.enabled);
	}

	private fallbackCandidates(
		taskType: RoutingTaskType,
		requestedProvider?: AIProviderName,
		requestedModel?: string
	) {
		const routeProvider = this.route(taskType).provider;
		// A caller-selected provider is an explicit user choice. Do not silently
		// change cost, privacy, or model behavior underneath that choice. The same
		// applies to a caller-selected model: it is tied to the routed provider.
		if (requestedProvider !== undefined || requestedModel !== undefined) {
			return [requestedProvider || routeProvider];
		}
		// Nor when it was to stay on this machine: better no answer than one from somewhere else.
		if (routeProvider === LOCAL_PROVIDER) return [LOCAL_PROVIDER];

		const preferred = this.config.ai.defaultProvider || routeProvider;
		const available = PROVIDER_FALLBACK_ORDER.filter((provider) =>
			this.isProviderAvailable(provider)
		);

		// A task route is the primary product decision (for example, Claude for
		// deeper emotional reasoning). The configured default is a fallback policy,
		// not a reason to silently replace every task route. Keep the routed provider
		// in the list even when it has no key so provider mocks and local adapters can
		// still exercise the route when no configured provider is available. A local model that nobody set up is not
		// what is missing.
		return [
			...new Set<AIProviderName>([
				routeProvider,
				preferred,
				...available,
				...PROVIDER_FALLBACK_ORDER.filter((provider) => provider !== LOCAL_PROVIDER)
			])
		];
	}

	private modelFor(provider: AIProviderName, taskType: RoutingTaskType) {
		const route = this.route(taskType);
		if (provider === route.provider) return route.model;
		return this.config.ai.providers[provider]?.model || DEFAULT_PROVIDER_MODELS[provider];
	}

	private isRetryableProviderError(error: unknown, provider: AIProviderName, model: string) {
		const normalized = normalizeProviderError(error, provider, model);
		if (normalized.retryable) return true;
		// Preserve compatibility with provider adapters that have not yet adopted
		// AIProviderError while keeping explicit non-retryable categories strict.
		if (isAIProviderError(error)) return false;
		const providerError = error as {
			status?: number;
			message?: string;
			code?: string;
			cause?: { code?: string; message?: string };
		};
		const message = providerError?.message || '';
		const networkCode = providerError?.code || providerError?.cause?.code || '';
		return (
			providerError?.status === 429 ||
			(providerError?.status !== undefined && providerError.status >= 500) ||
			/\b(429|5\d\d)\b/.test(message) ||
			/network error|fetch failed|timeout|temporarily unavailable|service error|ENOTFOUND|EAI_AGAIN|ECONNRESET|ECONNREFUSED|ETIMEDOUT|UND_ERR_/i.test(
				`${message} ${networkCode}`
			)
		);
	}

	private isAbort(error: unknown, signal?: AbortSignal) {
		return Boolean(signal?.aborted || (error instanceof Error && error.name === 'AbortError'));
	}

	generateChat(
		taskType: RoutingTaskType,
		options: GenerateChatOptions & { stream: true }
	): Promise<AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>>;
	generateChat(
		taskType: RoutingTaskType,
		options: GenerateChatOptions & { stream?: false }
	): Promise<GenerateChatResult>;
	generateChat(
		taskType: RoutingTaskType,
		options: GenerateChatOptions
	): Promise<GenerateChatResult | AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>>;
	async generateChat(
		taskType: RoutingTaskType,
		options: GenerateChatOptions
	): Promise<GenerateChatResult | AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>> {
		const executionContext: ExecutionContext =
			options.executionContext || DEFAULT_CHAT_EXECUTION_CONTEXT;
		if (options.enableWebSearch) {
			assertToolRequestAllowed(executionContext, { requiredCapabilities: ['browser'] });
		}
		const targetProvider = options.provider || this.route(taskType).provider;
		if (this.config.localOnly && targetProvider !== LOCAL_PROVIDER) {
			throw createProviderError({
				provider: targetProvider,
				category: 'invalid_request',
				advice: say.refusals.notLocal
			});
		}
		if (options.model !== undefined) validateModelIdentifier(targetProvider, options.model);
		const candidates = this.fallbackCandidates(taskType, options.provider, options.model);
		let lastError: unknown;
		let failedProvider: AIProviderName | undefined;

		for (const providerName of candidates) {
			if (
				!options.provider &&
				options.model === undefined &&
				!this.isProviderAvailable(providerName) &&
				candidates.some((candidate) => this.isProviderAvailable(candidate))
			) {
				continue;
			}
			const provider = this.providers[providerName];
			const mergedOptions = {
				...options,
				task: taskType,
				model: options.model ?? this.modelFor(providerName, taskType)
			};
			const tracker = trackAttempt(
				{
					provider: providerName,
					model: mergedOptions.model,
					task: taskType,
					fallbackFrom: failedProvider
				},
				this.onAttempt
			);
			const tooLate = () =>
				createProviderError({
					provider: providerName,
					model: mergedOptions.model,
					category: 'timeout'
				});
			const saidNothing = () =>
				createProviderError({
					provider: providerName,
					model: mergedOptions.model,
					category: 'provider_unavailable',
					detail: 'The answer was empty.'
				});
			const deadline = startDeadline(
				{ task: taskType, provider: providerName, stream: Boolean(options.stream) },
				options.signal
			);
			const ending = (error: unknown) =>
				this.isAbort(error, options.signal)
					? ({ outcome: 'cancelled' } as const)
					: ({
							outcome: 'error',
							errorCategory: normalizeProviderError(error, providerName, mergedOptions.model)
								.category
						} as const);
			try {
				const reply = await deadline.race(
					provider.generateChat({
						...mergedOptions,
						signal: deadline.signal
					} as GenerateChatOptions)
				);
				if (Symbol.asyncIterator in reply) {
					// Until something has been said, another service can still take over.
					let first = await deadline.race(reply.next());
					// Some begin with nothing.
					while (!first.done && first.value === '') first = await deadline.race(reply.next());
					if (first.done && !first.value.content.trim()) throw saidNothing();
					if (first.done || typeof first.value === 'string' || first.value.type === 'token') {
						tracker.sawToken();
					}
					return observeStream(goOnReading(first, reply, deadline, tooLate), tracker, ending);
				}
				if (!reply.content.trim()) throw saidNothing();
				deadline.stop();
				const { inputTokens, outputTokens } = reply;
				tracker.end({ outcome: 'ok', inputTokens, outputTokens });
				return reply;
			} catch (cause) {
				deadline.stop();
				const error = deadline.hasPassed ? tooLate() : cause;
				lastError = error;
				failedProvider = providerName;
				tracker.end(ending(error));
				if (this.isAbort(error, options.signal)) throw error;
				// A reply says what is wrong with a key or a model, so that somebody can put it right. Nobody sees that the
				// tone was never read, so there the next service takes over whatever the reason.
				const mayGoOn =
					this.isRetryableProviderError(error, providerName, mergedOptions.model) ||
					(taskType !== 'daily_chat' && isAIProviderError(error));
				if (!mayGoOn || providerName === candidates.at(-1)) {
					throw error;
				}
				logWarn('ai.provider_fallback', {
					provider: providerName,
					model: mergedOptions.model,
					operation: taskType
				});
			}
		}

		throw lastError instanceof Error ? lastError : new Error('No AI provider is available.');
	}
}

export const aiRouter = new AIRouter(undefined, undefined, (attempt) => {
	// Loaded on use, so code that only needs routing does not need a database.
	runInBackground('record_attempt', async () => {
		const { recordProviderAttempt } = await import('../db/queries/provider-logs');
		await recordProviderAttempt(attempt);
	});
});
