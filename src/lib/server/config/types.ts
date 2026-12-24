import type { AIProviderName } from '../ai/types';

/** A runtime environment source supplied by a host adapter or process. */
export type ConfigSource = Readonly<Record<string, string | undefined>>;

export type AIProviderConfig = {
	/** Whether MOONDAY may use it: it has a key, or it is local and was asked for. */
	enabled: boolean;
	apiKey?: string;
	baseUrl: string;
	model: string;
};

export type MoondayConfig = {
	app: {
		name: string;
		environment: string;
	};
	ai: {
		/** Scripted replies for tests and offline development; never true in production or staging. */
		fake: boolean;
		defaultProvider: AIProviderName;
		defaultModel: string;
		providers: Record<AIProviderName, AIProviderConfig>;
		/** How much a local model reads at once, instructions and conversation together. */
		ollamaContextTokens: number;
	};
	features: {
		memoryExtraction: boolean;
		vectorSearch: boolean;
		voice: boolean;
	};
	/** Nothing leaves this machine and its private network: no cloud AI, no web, no link previews. */
	localOnly: boolean;
	chat: {
		/** Roughly how many tokens of a conversation go along word for word before it is condensed. */
		historyTokens: number;
	};
	auth: {
		/** Everyone signs in. Off by default: on a personal machine the local user is the only one. */
		required: boolean;
	};
	/** Non-secret configuration migrations or normalization notices. */
	warnings: string[];
};
