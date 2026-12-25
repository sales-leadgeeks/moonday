import {
	AI_PROVIDER_NAMES,
	PROVIDER_API_KEY_ENV_KEYS,
	getConfig,
	validateModelIdentifier,
	type MoondayConfig
} from '../config';
import { PROVIDER_CATALOG, type ProviderModelCatalogKind } from '../config/catalog';
import {
	AIProviderError,
	createProviderError,
	providerErrorFromResponse,
	providerLabel
} from './errors';
import { LOCAL_PROVIDER } from '../../config/provider-defaults';
import { LocalOnlyError, outboundFetch } from '../net/outbound';
import { isRemoteModel } from './providers/ollama';
import type { AIProviderName } from './types';

export type ProviderHealthStatus =
	| 'available'
	| 'not_configured'
	| 'unsupported'
	| 'invalid_config'
	| 'authentication_error'
	| 'billing_error'
	| 'model_unavailable'
	| 'rate_limited'
	| 'timeout'
	| 'provider_unavailable';

export type ProviderHealthResult = Readonly<{
	provider: AIProviderName;
	model: string;
	status: ProviderHealthStatus;
	message: string;
	latencyMs?: number;
	/** Redacted detail shown only when the caller explicitly asks for debug output. */
	debugDetail?: string;
	/** IDs returned by a real provider model catalog, never guessed locally. */
	models?: readonly string[];
	modelCatalog: ProviderModelCatalogKind;
}>;

export type ProviderHealthOptions = Readonly<{
	provider: AIProviderName;
	model?: string;
	config?: MoondayConfig;
	fetch?: typeof globalThis.fetch;
	signal?: AbortSignal;
	timeoutMs?: number;
}>;

export type ProviderCatalogOptions = Readonly<{
	config?: MoondayConfig;
	fetch?: typeof globalThis.fetch;
	signal?: AbortSignal;
	timeoutMs?: number;
}>;

type ProviderModelListResult = Readonly<{
	provider: AIProviderName;
	model: string;
	status: ProviderHealthStatus;
	models?: readonly string[];
	modelCatalog: ProviderModelCatalogKind;
	message: string;
	latencyMs?: number;
	debugDetail?: string;
}>;

const DEFAULT_HEALTH_TIMEOUT_MS = 5_000;

function joinUrl(baseUrl: string, path: string): string {
	return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

function modelFromConfig(provider: AIProviderName, config: MoondayConfig, model?: string): string {
	return model === undefined
		? config.ai.providers[provider].model
		: validateModelIdentifier(provider, model);
}

function apiKeyName(provider: AIProviderName): string {
	return PROVIDER_API_KEY_ENV_KEYS[provider][0];
}

function statusFromError(error: AIProviderError): ProviderHealthStatus {
	switch (error.category) {
		case 'not_configured':
			return 'not_configured';
		case 'authentication':
			return 'authentication_error';
		case 'billing':
			return 'billing_error';
		case 'model_unavailable':
			return 'model_unavailable';
		case 'rate_limit':
			return 'rate_limited';
		case 'timeout':
			return 'timeout';
		default:
			return 'provider_unavailable';
	}
}

function invalidConfigResult(
	provider: AIProviderName,
	model: string,
	message: string
): ProviderHealthResult {
	return {
		provider,
		model,
		status: 'invalid_config',
		message,
		modelCatalog: PROVIDER_CATALOG[provider].modelListKind
	};
}

function withTimeout(
	signal: AbortSignal | undefined,
	timeoutMs: number
): { signal: AbortSignal; timedOut: () => boolean; dispose: () => void } {
	const controller = new AbortController();
	let didTimeout = false;
	const timer = setTimeout(() => {
		didTimeout = true;
		controller.abort(new DOMException('Provider health check timed out', 'TimeoutError'));
	}, timeoutMs);
	const forwardAbort = () => controller.abort(signal?.reason);
	if (signal?.aborted) forwardAbort();
	else signal?.addEventListener('abort', forwardAbort, { once: true });

	return {
		signal: controller.signal,
		timedOut: () => didTimeout,
		dispose: () => {
			clearTimeout(timer);
			signal?.removeEventListener('abort', forwardAbort);
		}
	};
}

function extractModelIds(payload: unknown): string[] | null {
	if (!payload || typeof payload !== 'object') return null;
	const listed =
		(payload as { data?: unknown; models?: unknown }).data ??
		(payload as { models?: unknown }).models;
	if (!Array.isArray(listed)) return null;
	// One that Ollama passes on to its cloud is not one MOONDAY would use.
	const data = listed.filter((entry) => !isRemoteModel(entry ?? {}));

	const ids = data
		.map((entry) => {
			if (typeof entry === 'string') return entry;
			if (!entry || typeof entry !== 'object') return null;
			// OpenAI-compatible services say `id`, Ollama says `model`.
			const { id, model } = entry as { id?: unknown; model?: unknown };
			if (typeof id === 'string') return id;
			if (typeof model === 'string') return model;
			return null;
		})
		.filter((id): id is string => Boolean(id));
	return ids.length === data.length ? ids : null;
}

function unsupportedResult(
	provider: AIProviderName,
	model: string,
	message: string
): ProviderModelListResult {
	return {
		provider,
		model,
		status: 'unsupported',
		modelCatalog: 'unsupported',
		message
	};
}

async function listModels(
	provider: AIProviderName,
	model: string,
	config: MoondayConfig,
	options: ProviderCatalogOptions
): Promise<ProviderModelListResult> {
	const startedAt = Date.now();
	const catalog = PROVIDER_CATALOG[provider];
	if (!catalog.modelListPath) {
		return unsupportedResult(
			provider,
			model,
			`${providerLabel(provider)} does not expose a supported model catalog endpoint.`
		);
	}

	if (config.ai.fake) {
		return {
			provider,
			model,
			status: 'available',
			models: [model],
			modelCatalog: catalog.modelListKind,
			latencyMs: 0,
			message: `${providerLabel(provider)} is scripted (MOONDAY_FAKE_AI).`
		};
	}

	const { apiKey, enabled } = config.ai.providers[provider];
	if (!enabled) {
		return {
			provider,
			model,
			status: 'not_configured',
			modelCatalog: catalog.modelListKind,
			message: `${apiKeyName(provider)} is not configured.`
		};
	}

	const checkedUrl = joinUrl(config.ai.providers[provider].baseUrl, catalog.modelListPath);
	const request = withTimeout(options.signal, options.timeoutMs ?? DEFAULT_HEALTH_TIMEOUT_MS);
	// The local model answers from this machine or not at all, here as in a conversation.
	const where = { mustBeLocal: provider === LOCAL_PROVIDER };
	const fetchImpl =
		options.fetch ?? ((input: string, init: RequestInit) => outboundFetch(input, init, where));

	try {
		const headers: Record<string, string> = { Accept: 'application/json' };
		if (catalog.modelListKind === 'anthropic') {
			headers['x-api-key'] = apiKey!;
			headers['anthropic-version'] = '2023-06-01';
		} else if (apiKey) {
			headers.Authorization = `Bearer ${apiKey}`;
		}

		const response = await fetchImpl(checkedUrl, {
			method: 'GET',
			headers,
			signal: request.signal
		});
		if (!response.ok) {
			throw await providerErrorFromResponse(provider, model, response);
		}

		let payload: unknown;
		try {
			payload = await response.json();
		} catch (cause) {
			throw createProviderError({
				provider,
				model,
				status: 503,
				category: 'provider_unavailable',
				message: `${providerLabel(provider)} returned an invalid model catalog response.`,
				detail: cause instanceof Error ? cause.message : String(cause),
				cause
			});
		}

		const models = extractModelIds(payload);
		if (!models) {
			throw createProviderError({
				provider,
				model,
				status: 503,
				category: 'provider_unavailable',
				message: `${providerLabel(provider)} returned an unusable model catalog.`
			});
		}

		// Ollama lists `name:latest` for a model asked for as `name`.
		const isListed = models.includes(model) || models.includes(`${model}:latest`);
		return {
			provider,
			model,
			status: isListed ? 'available' : 'model_unavailable',
			models,
			modelCatalog: catalog.modelListKind,
			latencyMs: Date.now() - startedAt,
			message: isListed
				? `${providerLabel(provider)} model is available.`
				: `${providerLabel(provider)} model "${model}" was not returned by the provider catalog.`
		};
	} catch (error) {
		if (options.signal?.aborted) throw error;
		if (request.timedOut()) {
			return {
				provider,
				model,
				status: 'timeout',
				modelCatalog: catalog.modelListKind,
				latencyMs: Date.now() - startedAt,
				message: `${providerLabel(provider)} model catalog check timed out.`
			};
		}
		const normalized =
			error instanceof AIProviderError
				? error
				: createProviderError({
						provider,
						model,
						status: 503,
						category: 'provider_unavailable',
						// What to do about it, instead of "temporarily unavailable".
						...(error instanceof LocalOnlyError ? { message: error.message } : {}),
						cause: error
					});
		return {
			provider,
			model,
			status: statusFromError(normalized),
			modelCatalog: catalog.modelListKind,
			message: normalized.message,
			latencyMs: Date.now() - startedAt,
			...(normalized.detail ? { debugDetail: normalized.detail } : {})
		};
	} finally {
		request.dispose();
	}
}

/**
 * Check one provider/model using only its non-generation model catalog API.
 * It never calls `/chat/completions` or an equivalent generation endpoint.
 */
export async function checkProviderHealth(
	options: ProviderHealthOptions
): Promise<ProviderHealthResult> {
	const config = options.config ?? getConfig();
	let model: string;
	try {
		model = modelFromConfig(options.provider, config, options.model);
	} catch (error) {
		return invalidConfigResult(
			options.provider,
			options.model ?? config.ai.providers[options.provider].model,
			error instanceof Error ? error.message : 'Invalid model configuration.'
		);
	}

	const result = await listModels(options.provider, model, config, options);
	return result;
}

export async function checkConfiguredProviderHealth(
	options: ProviderCatalogOptions = {}
): Promise<readonly ProviderHealthResult[]> {
	const config = options.config ?? getConfig();
	return Promise.all(
		AI_PROVIDER_NAMES.map((provider) => checkProviderHealth({ ...options, provider, config }))
	);
}
