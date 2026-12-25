import { LOCAL_PROVIDER } from '../../config/provider-defaults';
import type { AIProviderName, ChatStreamChunk, GenerateChatResult, RoutingTaskType } from './types';

/**
 * How long a service may take before MOONDAY goes on without it. Without a limit, one that takes a request and never
 * answers keeps a reply waiting for minutes, although it was only asked for the tone.
 */
const SECONDS: Record<RoutingTaskType, number> = {
	daily_chat: 45,
	fallback: 45,
	// The reply waits for this one.
	emotional_reason: 10,
	conversation_title: 15,
	memory_extract: 30,
	conversation_summary: 60,
	reflection_deep: 90
};
/** A whole reply in one piece takes longer than its first word. */
const WHOLE_REPLY_SECONDS = 120;
/** Between two words of a reply. */
const SILENCE_SECONDS = 45;
/** A model on this machine may have to be loaded first, and has no data centre behind it. */
const LOCAL_FACTOR = 6;

const scaled = (seconds: number, provider: AIProviderName) =>
	seconds * 1000 * (provider === LOCAL_PROVIDER ? LOCAL_FACTOR : 1);

export type Deadline = ReturnType<typeof startDeadline>;

export function startDeadline(
	{ task, provider, stream }: { task: RoutingTaskType; provider: AIProviderName; stream: boolean },
	outer?: AbortSignal
) {
	const controller = new AbortController();
	let timer: ReturnType<typeof setTimeout> | undefined;
	const start = (seconds: number) => {
		clearTimeout(timer);
		timer = setTimeout(
			() => controller.abort(new DOMException('The service took too long.', 'TimeoutError')),
			scaled(seconds, provider)
		);
	};
	start(task === 'daily_chat' && !stream ? WHOLE_REPLY_SECONDS : SECONDS[task]);

	return {
		/** Ends the request when time is up, or when whoever asked does not want it any more. */
		signal: outer ? AbortSignal.any([outer, controller.signal]) : controller.signal,
		get hasPassed() {
			return controller.signal.aborted && !outer?.aborted;
		},
		stop: () => clearTimeout(timer),
		waitForMore: () => start(SILENCE_SECONDS),
		/** Also for a service that does not listen to the signal. */
		race<T>(work: Promise<T>): Promise<T> {
			const { signal } = controller;
			return new Promise<T>((resolve, reject) => {
				const giveUp = () => reject(signal.reason as Error);
				if (signal.aborted) giveUp();
				signal.addEventListener('abort', giveUp, { once: true });
				work.then(resolve, reject).finally(() => signal.removeEventListener('abort', giveUp));
			});
		}
	};
}

type Reply = AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>;

/** Goes on with a reply whose first piece has been read. The clock runs only while the service is to speak. */
export async function* goOnReading(
	first: IteratorResult<ChatStreamChunk, GenerateChatResult>,
	reply: Reply,
	deadline: Deadline,
	tooLate: () => Error
): Reply {
	let next = first;
	try {
		while (!next.done) {
			deadline.stop();
			yield next.value;
			deadline.waitForMore();
			next = await deadline.race(reply.next());
		}
		return next.value;
	} catch (error) {
		throw deadline.hasPassed ? tooLate() : error;
	} finally {
		deadline.stop();
		if (!next.done) void reply.return?.(undefined as never).catch(() => {});
	}
}
