import type { ExecutionContext } from '../capabilities';

export type AIProviderName = 'deepseek' | 'claude' | 'groq' | 'kiwi' | 'ollama';

export type RoutingTaskType =
	| 'daily_chat'
	| 'conversation_title'
	| 'conversation_summary'
	| 'memory_extract'
	| 'reflection_deep'
	| 'emotional_reason'
	| 'fallback';

export type ChatMessage = {
	role: 'system' | 'user' | 'assistant' | 'tool';
	content: string;
	/** The address of a link the user confirmed. For MOONDAY only; the model reads it in the text. */
	sharedUrl?: string;
	name?: string;
	tool_call_id?: string;
	tool_calls?: unknown[];
	images?: Array<{
		mediaType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';
		data: string;
	}>;
	videos?: Array<{
		mediaType: 'video/mp4' | 'video/webm' | 'video/quicktime';
		data: string;
	}>;
};

export type GenerateChatOptions = {
	/** Set by the router: what the reply is for. */
	task?: RoutingTaskType;
	provider?: AIProviderName;
	model?: string;
	messages: ChatMessage[];
	temperature?: number;
	maxTokens?: number;
	stream?: boolean;
	enableWebSearch?: boolean;
	/** Application-owned capability policy; absent means deny-by-default chat. */
	executionContext?: ExecutionContext;
	/** Aborts in-flight provider HTTP requests when the client disconnects. */
	signal?: AbortSignal;
};

export type GenerateChatResult = {
	content: string;
	provider: AIProviderName;
	model: string;
	inputTokens?: number;
	outputTokens?: number;
	latencyMs?: number;
};

export type ChatStreamChunk =
	string | { type: 'token'; content: string } | { type: 'status'; message: string };

export interface AIProvider {
	name: AIProviderName;
	generateChat(
		options: GenerateChatOptions & { stream: true }
	): Promise<AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>>;
	generateChat(options: GenerateChatOptions & { stream?: false }): Promise<GenerateChatResult>;
	generateChat(
		options: GenerateChatOptions
	): Promise<GenerateChatResult | AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>>;
}
