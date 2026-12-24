/**
 * Non-secret provider metadata shared by the server configuration and the
 * client settings UI. Runtime API keys, availability, and environment
 * overrides remain server-owned.
 */
export const PROVIDER_NAMES = ['deepseek', 'claude', 'groq', 'kiwi', 'ollama'] as const;
export type ProviderName = (typeof PROVIDER_NAMES)[number];

export const DEFAULT_PROVIDER_MODELS: Readonly<Record<ProviderName, string>> = {
	deepseek: 'deepseek-v4-flash',
	claude: 'claude-sonnet-5',
	groq: 'openai/gpt-oss-20b',
	kiwi: 'Qwen3.6-35B-A3B',
	// Small enough for an ordinary computer, and at home in English and Indonesian.
	ollama: 'qwen3:8b'
};

/** The one that runs on the user's own machine or network. Everything else is somebody else's computer. */
export const LOCAL_PROVIDER: Extract<ProviderName, 'ollama'> = 'ollama';

export const DEFAULT_AI_PROVIDER: ProviderName = 'groq';
export const DEFAULT_AI_MODEL = DEFAULT_PROVIDER_MODELS[DEFAULT_AI_PROVIDER];
