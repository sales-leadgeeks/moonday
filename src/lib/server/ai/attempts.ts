import type { ProviderErrorCategory } from './errors';
import type { AIProviderName, ChatStreamChunk, GenerateChatResult, RoutingTaskType } from './types';

/**
 * One request to one provider: how long it took and how it ended. It holds no prompt, no reply and no
 * provider message, and names no user or conversation.
 */
export type ProviderAttempt = {
	provider: AIProviderName;
	model: string;
	task: RoutingTaskType;
	outcome: 'ok' | 'error' | 'cancelled';
	errorCategory?: ProviderErrorCategory;
	latencyMs: number;
	firstTokenMs?: number;
	inputTokens?: number;
	outputTokens?: number;
	fallbackFrom?: AIProviderName;
};

export type AttemptListener = (attempt: ProviderAttempt) => void;

type Ending = Pick<ProviderAttempt, 'outcome'> &
	Partial<Pick<ProviderAttempt, 'errorCategory' | 'inputTokens' | 'outputTokens'>>;

/** Times one attempt and reports it exactly once, however it ends. */
export function trackAttempt(
	about: Pick<ProviderAttempt, 'provider' | 'model' | 'task' | 'fallbackFrom'>,
	listener: AttemptListener | undefined
) {
	const startedAt = performance.now();
	let firstTokenMs: number | undefined;
	let reported = false;
	const elapsed = () => Math.round(performance.now() - startedAt);

	return {
		sawToken() {
			firstTokenMs ??= elapsed();
		},
		end(ending: Ending) {
			if (reported) return;
			reported = true;
			listener?.({ ...about, ...ending, firstTokenMs, latencyMs: elapsed() });
		}
	};
}

export type AttemptTracker = ReturnType<typeof trackAttempt>;

/** Passes a reply through unchanged while noting its first token and its ending. */
export async function* observeStream(
	stream: AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>,
	tracker: AttemptTracker,
	categorize: (error: unknown) => Ending
): AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown> {
	try {
		while (true) {
			const { done, value } = await stream.next();
			if (done) {
				tracker.end({
					outcome: 'ok',
					inputTokens: value.inputTokens,
					outputTokens: value.outputTokens
				});
				return value;
			}
			if (typeof value === 'string' || value.type === 'token') tracker.sawToken();
			yield value;
		}
	} catch (error) {
		tracker.end(categorize(error));
		throw error;
	} finally {
		// Still open here only if the reader stopped listening.
		tracker.end({ outcome: 'cancelled' });
		void stream.return?.(undefined as never).catch(() => {});
	}
}
