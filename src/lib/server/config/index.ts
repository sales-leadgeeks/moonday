import type { AIProviderName } from '../ai/types';
import {
	AI_PROVIDER_NAMES,
	DEFAULT_AI_PROVIDER,
	DEFAULT_PROVIDER_BASE_URLS,
	DEFAULT_PROVIDER_MODELS,
	LEGACY_MODEL_FALLBACKS,
	PROVIDER_API_KEY_ENV_KEYS,
	PROVIDER_BASE_URL_ENV_KEYS,
	PROVIDER_MODEL_ENV_KEYS
} from './constants';
import { LOCAL_PROVIDER } from '../../config/provider-defaults';
import type { ConfigSource, MoondayConfig } from './types';
import { decidedByShell, getRuntimeEnvironment, overruledByEnvFile } from './runtime';
import { redactSensitiveText } from '../security/redaction';

export { getRuntimeEnvironment } from './runtime';

export * from './constants';
export * from './catalog';
export type * from './types';
export {
	inspectStagingConfiguration,
	STAGING_LOOPBACK_HOST,
	STAGING_PORT,
	StagingConfigurationError,
	validateStagingConfiguration
} from './deployment';
export type {
	StagingConfigurationIssue,
	StagingConfigurationIssueCode,
	StagingConfigurationOptions
} from './deployment';

export type ConfigErrorCode =
	| 'INVALID_DEFAULT_PROVIDER'
	| 'INVALID_MODEL'
	| 'FAKE_PROVIDER_FORBIDDEN'
	| 'INVALID_REQUIRE_LOGIN'
	| 'INVALID_LOCAL_ONLY';

/** A local configuration error, distinct from a remote provider failure. */
export class MoondayConfigError extends Error {
	readonly code: ConfigErrorCode;

	constructor(code: ConfigErrorCode, message: string) {
		super(message);
		this.name = 'MoondayConfigError';
		this.code = code;
	}
}

function read(source: ConfigSource, key: string): string | undefined {
	const value = source[key];
	if (typeof value !== 'string') return undefined;
	const trimmed = value.trim();
	return trimmed || undefined;
}

function processEnvironment(): ConfigSource {
	return typeof process === 'undefined' ? {} : process.env;
}

function readFirst(source: ConfigSource, keys: readonly string[]): string | undefined {
	for (const key of keys) {
		const value = read(source, key);
		if (value) return value;
	}
	return undefined;
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
	if (!value) return fallback;
	if (['false', '0', 'off', 'no'].includes(value.toLowerCase())) return false;
	if (['true', '1', 'on', 'yes'].includes(value.toLowerCase())) return true;
	return fallback;
}

function isAIProviderName(value: string): value is AIProviderName {
	return (AI_PROVIDER_NAMES as readonly string[]).includes(value);
}

function validateModel(provider: AIProviderName, model: string, sourceKey: string): string {
	const containsControlCharacter = [...model].some((character) => {
		const code = character.charCodeAt(0);
		return code <= 0x1f || code === 0x7f;
	});
	if (!model || model.length > 200 || containsControlCharacter) {
		throw new MoondayConfigError(
			'INVALID_MODEL',
			`${sourceKey} must be a single-line model identifier for ${provider}.`
		);
	}
	return model;
}

/** Validate a runtime model override before it reaches a provider request. */
export function validateModelIdentifier(
	provider: AIProviderName,
	model: string,
	sourceKey = 'model override'
): string {
	return validateModel(provider, model.trim(), sourceKey);
}

function resolveModel(
	provider: AIProviderName,
	model: string,
	sourceKey: string,
	warnings: string[]
): string {
	const validModel = validateModel(provider, model, sourceKey);
	const replacement = LEGACY_MODEL_FALLBACKS[provider]?.[validModel];
	if (!replacement) return validModel;

	warnings.push(
		`${sourceKey}=${validModel} is no longer available for ${provider}; using ${replacement}. Update the environment file to make this explicit.`
	);
	return replacement;
}

function providerModel(
	source: ConfigSource,
	provider: AIProviderName,
	defaultProvider: AIProviderName,
	defaultModel: string,
	warnings: string[]
): string {
	if (provider === defaultProvider) return defaultModel;

	const sourceKey = PROVIDER_MODEL_ENV_KEYS[provider];
	const configuredModel = read(source, sourceKey);
	return resolveModel(
		provider,
		configuredModel || DEFAULT_PROVIDER_MODELS[provider],
		sourceKey,
		warnings
	);
}

function providerBaseUrl(source: ConfigSource, provider: AIProviderName): string {
	return (
		read(source, PROVIDER_BASE_URL_ENV_KEYS[provider]) || DEFAULT_PROVIDER_BASE_URLS[provider]
	).replace(/\/$/, '');
}

/**
 * `MOONDAY_FAKE_AI` replaces every provider with scripted replies. A deployed instance must never
 * answer someone with those, so the flag is an error there rather than being ignored.
 */
function fakeProviderEnabled(source: ConfigSource): boolean {
	if (!parseBoolean(read(source, 'MOONDAY_FAKE_AI'), false)) return false;
	const environment = read(source, 'APP_ENV')?.toLowerCase();
	if (
		environment === 'staging' ||
		environment === 'production' ||
		read(source, 'NODE_ENV')?.toLowerCase() === 'production'
	) {
		throw new MoondayConfigError(
			'FAKE_PROVIDER_FORBIDDEN',
			'MOONDAY_FAKE_AI must not be set in production or staging. Remove it and restart.'
		);
	}
	return true;
}

/**
 * Reads a switch that protects private data. A value that is not understood stops the server instead of
 * quietly meaning "no".
 */
function strictSwitch(
	source: ConfigSource,
	key: 'MOONDAY_REQUIRE_LOGIN' | 'MOONDAY_LOCAL_ONLY',
	code: ConfigErrorCode
): boolean {
	const value = read(source, key)?.toLowerCase();
	if (!value || ['0', 'false', 'no', 'off'].includes(value)) return false;
	if (['1', 'true', 'yes', 'on'].includes(value)) return true;
	throw new MoondayConfigError(code, `${key} must be "true" or "false".`);
}

const TOKEN_SETTINGS = {
	MOONDAY_HISTORY_TOKENS: { fallback: 2_400, min: 500, max: 100_000 },
	OLLAMA_CONTEXT_TOKENS: { fallback: 8_192, min: 2_048, max: 262_144 }
} as const;

function tokenSetting(
	source: ConfigSource,
	key: keyof typeof TOKEN_SETTINGS,
	warnings: string[]
): number {
	const { fallback, min, max } = TOKEN_SETTINGS[key];
	const value = read(source, key);
	if (!value) return fallback;
	if (/^\d+$/.test(value) && Number(value) >= min && Number(value) <= max) return Number(value);
	warnings.push(`${key} must be a whole number from ${min} to ${max}; using ${fallback}.`);
	return fallback;
}

/**
 * Parse host-provided environment values into one framework-neutral snapshot.
 * The optional source is the adapter seam: SvelteKit, Bun, tests, and future
 * runtimes can all provide the same simple string map without importing one
 * another's environment modules.
 */
export function loadConfig(source: ConfigSource = processEnvironment()): MoondayConfig {
	const fake = fakeProviderEnabled(source);
	const rawProvider = read(source, 'DEFAULT_AI_PROVIDER')?.toLowerCase();
	if (rawProvider && !isAIProviderName(rawProvider)) {
		throw new MoondayConfigError(
			'INVALID_DEFAULT_PROVIDER',
			`DEFAULT_AI_PROVIDER="${redactSensitiveText(rawProvider)}" is unsupported. Choose one of: ${AI_PROVIDER_NAMES.join(', ')}.`
		);
	}

	const localOnly = strictSwitch(source, 'MOONDAY_LOCAL_ONLY', 'INVALID_LOCAL_ONLY');
	const wantedProvider: AIProviderName = rawProvider
		? (rawProvider as AIProviderName)
		: DEFAULT_AI_PROVIDER;
	const defaultProvider = localOnly ? LOCAL_PROVIDER : wantedProvider;
	const warnings: string[] = [];
	// The model belongs to the provider it was named for.
	const namedModel =
		defaultProvider === wantedProvider ? read(source, 'DEFAULT_AI_MODEL') : undefined;
	// Who only changes the provider still has the model of the one before in there.
	const isOfAnother =
		namedModel !== undefined &&
		namedModel !== DEFAULT_PROVIDER_MODELS[defaultProvider] &&
		Object.values(DEFAULT_PROVIDER_MODELS).includes(namedModel);
	if (isOfAnother) {
		warnings.push(
			`DEFAULT_AI_MODEL="${namedModel}" belongs to another provider than ${defaultProvider} and is not used.`
		);
	}
	const configuredDefaultModel = isOfAnother ? undefined : namedModel;
	const providerDefaultModel = read(source, PROVIDER_MODEL_ENV_KEYS[defaultProvider]);
	const defaultModelSource = configuredDefaultModel
		? 'DEFAULT_AI_MODEL'
		: providerDefaultModel
			? PROVIDER_MODEL_ENV_KEYS[defaultProvider]
			: 'DEFAULT_AI_MODEL';
	const defaultModel = resolveModel(
		defaultProvider,
		configuredDefaultModel || providerDefaultModel || DEFAULT_PROVIDER_MODELS[defaultProvider],
		defaultModelSource,
		warnings
	);

	const providers = {} as Record<AIProviderName, MoondayConfig['ai']['providers'][AIProviderName]>;
	for (const provider of AI_PROVIDER_NAMES) {
		const isLocal = provider === LOCAL_PROVIDER;
		// Real keys are not even read while replies are scripted, nor when nothing may leave this machine.
		const setting = readFirst(source, PROVIDER_API_KEY_ENV_KEYS[provider]);
		const apiKey = localOnly || isLocal ? undefined : fake ? 'fake' : setting;
		providers[provider] = {
			enabled: isLocal
				? localOnly || defaultProvider === provider || Boolean(setting)
				: Boolean(apiKey),
			apiKey,
			baseUrl: providerBaseUrl(source, provider),
			model:
				provider === defaultProvider
					? defaultModel
					: providerModel(source, provider, defaultProvider, defaultModel, warnings)
		};
	}

	const historyTokens = tokenSetting(source, 'MOONDAY_HISTORY_TOKENS', warnings);
	const ollamaContextTokens = tokenSetting(source, 'OLLAMA_CONTEXT_TOKENS', warnings);
	// Ollama cuts off what does not fit without a word, and the instructions come first.
	if (providers.ollama.enabled && historyTokens > ollamaContextTokens / 2) {
		warnings.push(
			'MOONDAY_HISTORY_TOKENS should be at most half of OLLAMA_CONTEXT_TOKENS, or the local model forgets its instructions.'
		);
	}
	if (localOnly) {
		warnings.push('MOONDAY_LOCAL_ONLY is on: only Ollama on this machine or network is used.');
	}
	if (fake) warnings.push('MOONDAY_FAKE_AI is on: replies are scripted, not from an AI model.');

	return {
		app: {
			environment: read(source, 'APP_ENV') || 'development'
		},
		ai: {
			fake,
			defaultProvider,
			defaultModel,
			providers,
			ollamaContextTokens
		},
		features: {
			memoryExtraction: parseBoolean(read(source, 'ENABLE_MEMORY_EXTRACTION'), true),
			vectorSearch: parseBoolean(read(source, 'ENABLE_VECTOR_SEARCH'), true)
		},
		chat: { historyTokens },
		auth: { required: strictSwitch(source, 'MOONDAY_REQUIRE_LOGIN', 'INVALID_REQUIRE_LOGIN') },
		localOnly,
		warnings
	};
}

/** Alias for callers that prefer an explicit getter name. */
export function getConfig(): MoondayConfig {
	const config = loadConfig(getRuntimeEnvironment());
	const overruled = overruledByEnvFile();
	const decided = decidedByShell();
	const are = (names: string[]) =>
		`${names.join(', ')} in your shell ${names.length > 1 ? 'are' : 'is'}`;
	const warnings = [
		...config.warnings,
		...(overruled.length
			? [
					`${are(overruled)} not used, because .env says something else. Change it there, or set MOONDAY_ENV_WINS=true.`
				]
			: []),
		...(decided.length
			? [
					`${are(decided)} used, and .env says something else. If that belongs to another program, start MOONDAY without it: \`env ${decided.map((name) => `-u ${name}`).join(' ')} …\`.`
				]
			: [])
	];
	return warnings.length === config.warnings.length ? config : { ...config, warnings };
}
