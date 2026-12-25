import type {
	AIProvider,
	AIProviderName,
	ChatStreamChunk,
	GenerateChatOptions,
	GenerateChatResult
} from '../types';
import { createProviderError, type ProviderErrorCategory } from '../errors';

/**
 * A scripted stand-in for a language model, used by end-to-end tests and offline development.
 *
 * Enabled only by `MOONDAY_FAKE_AI=1`; `loadConfig` refuses that flag in production and staging.
 * The router then puts one instance behind every provider name, so routing, fallback, streaming,
 * usage accounting and persistence run for real without a key or a network request.
 *
 * The same input always produces the same output. A user message can ask for a failure or a slow
 * reply with a directive, which is left out of the scripted answer:
 *
 * - `[[fake:slow]]` or `[[fake:slow=800]]`: wait that many milliseconds before every token.
 * - `[[fake:late=3000]]`: the title and the suggestions take that long; the reply does not.
 * - `[[fake:error=rate_limit]]`: fail before the first token, on every provider and every task.
 *   Any `ProviderErrorCategory` works.
 * - `[[fake:down=groq]]`: only the named provider is unavailable, so fallback can take over.
 * - `[[fake:cut]]`: break the stream after a few tokens.
 * - `[[fake:long]]`: a reply of about 400 words.
 * - `[[fake:replaces=M1]]`: the suggested memory takes the place of the closest known one.
 * - `[[fake:danger=self]]`: the classifier worries about somebody's safety.
 */
const DIRECTIVE = /\[\[fake:([a-z]+)(?:=([\w-]+))?\]\]/g;
const DEFAULT_SLOW_MS = 400;
const CUT_AFTER_TOKENS = 4;

const ERROR_CATEGORIES: readonly ProviderErrorCategory[] = [
	'not_configured',
	'authentication',
	'billing',
	'model_unavailable',
	'rate_limit',
	'timeout',
	'provider_unavailable',
	'invalid_request',
	'unknown'
];

const CATEGORY_STATUS: Partial<Record<ProviderErrorCategory, number>> = {
	authentication: 401,
	billing: 402,
	model_unavailable: 404,
	rate_limit: 429,
	timeout: 504,
	provider_unavailable: 503,
	invalid_request: 400
};

const EMOTION_WORDS: ReadonlyArray<[label: string, moodScore: number, words: RegExp]> = [
	['overwhelmed', -3, /overwhelm|too much|kewalahan/i],
	['anxious', -2, /anxious|worried|nervous|cemas|khawatir/i],
	['sad', -3, /\bsad\b|\bcry|sedih|menangis/i],
	['angry', -3, /angry|furious|marah|kesal/i],
	['lonely', -2, /lonely|alone|kesepian/i],
	['tired', -1, /tired|exhausted|lelah|capek/i],
	['happy', 3, /happy|glad|great|senang|bahagia/i],
	['hopeful', 2, /hope|semoga|berharap/i],
	['calm', 2, /calm|peaceful|tenang/i]
];

const DURABLE =
	/remember|prefer|favou?rite|goal|project|always|every time|ingat|lebih suka|tujuan/i;
/** Where shared files and links begin; the scripted reply quotes only what the user wrote. */
const ATTACHED_CONTEXT = /\n\n\[(?:Context supplied via|Confirmed link preview)/;
const INDONESIAN = /\b(aku|saya|kamu|tidak|nggak|yang|dan|hari ini|sedang|dengan|untuk)\b/i;

type Directives = Map<string, string>;

function parseDirectives(text: string): Directives {
	return new Map([...text.matchAll(DIRECTIVE)].map((match) => [match[1], match[2] ?? '']));
}

function withoutDirectives(text: string): string {
	return text.replace(DIRECTIVE, '').replace(/\s+/g, ' ').trim();
}

function lastUserText(options: GenerateChatOptions): string {
	return options.messages.findLast((message) => message.role === 'user')?.content ?? '';
}

function shorten(text: string, limit: number): string {
	return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
}

function scriptedEmotion(text: string): string {
	const [primaryEmotion, moodScore] = EMOTION_WORDS.find(([, , words]) => words.test(text)) ?? [
		'neutral',
		0
	];
	return JSON.stringify({
		primaryEmotion,
		moodScore,
		confidence: primaryEmotion === 'neutral' ? 0.5 : 0.85,
		shouldStoreMemory: DURABLE.test(text),
		danger: /\[\[fake:danger=(\w+)\]\]/.exec(text)?.[1] ?? null
	});
}

function scriptedMemories(prompt: string): string {
	const newest = prompt.split("The user's newest message:").at(-1) ?? '';
	const message = withoutDirectives(newest);
	if (!DURABLE.test(message)) return '[]';
	const fact = message.replace(/^.*?(?:remember|ingat)(?:\s+(?:that|bahwa))?\s+/i, '');
	const title = fact
		.split(' ')
		.slice(0, 5)
		.join(' ')
		.replace(/[.,!?]+$/, '');
	return JSON.stringify([
		{
			type: /goal|tujuan/i.test(fact)
				? 'personal_goal'
				: /exam|ujian/i.test(fact)
					? 'open_thread'
					: 'preference',
			title: title.charAt(0).toUpperCase() + title.slice(1),
			content: fact,
			importance: 4,
			confidence: 0.9,
			replaces: /\[\[fake:replaces=(M\d+)\]\]/.exec(newest)?.[1] ?? null
		}
	]);
}

function scriptedTitle(prompt: string): string {
	const quoted = prompt.match(/^User: (".*")$/m)?.[1];
	const message = withoutDirectives(quoted ? (JSON.parse(quoted) as string) : prompt);
	return `About ${message.split(' ').slice(0, 5).join(' ')}`;
}

/** Names what the user wrote, so a test can tell what a recap covers. */
function scriptedRecap(prompt: string): string {
	const said = [...prompt.matchAll(/^User: (.+)$/gm)].map(([, text]) =>
		shorten(withoutDirectives(text), 40)
	);
	const earlier = /The recap so far:\n<[^>]+>\n([^<]*)\n</.exec(prompt)?.[1] ?? '';
	return [earlier, said.length > 0 ? `You wrote about: ${said.join('; ')}.` : '']
		.filter(Boolean)
		.join(' ');
}

function scriptedReflection(options: GenerateChatOptions): string {
	const wantsJson = options.messages.some(
		(message) => message.role === 'system' && message.content.includes('JSON')
	);
	if (!wantsJson) {
		return 'It looks like the week held some lighter moments next to a few heavier ones. One small rest could be a kind next step.';
	}
	return JSON.stringify({
		moodSummary: 'A mixed day with a steady undertone.',
		emotionalSummary:
			'It sounds like the day asked for some patience, and there were calmer moments too.',
		importantEvents: 'You checked in and put a few thoughts into words.',
		suggestedFocus: 'Pick one small thing that would make tomorrow easier.'
	});
}

function scriptedReply(text: string, directives: Directives): string {
	const message = withoutDirectives(text.split(ATTACHED_CONTEXT)[0]);
	const reply = INDONESIAN.test(message)
		? `Aku mendengarkan. Kamu menulis: "${shorten(message, 120)}". Apa satu langkah kecil yang terasa mungkin sekarang?`
		: `I hear you. You wrote: "${shorten(message, 120)}". What is one small next step that feels possible right now?`;
	if (!directives.has('long')) return reply;
	const paragraph =
		'Some thoughts take a while to settle, and there is no hurry here. Let us look at one part of it at a time.';
	return [reply, ...Array.from({ length: 18 }, () => paragraph)].join('\n\n');
}

function scriptedContent(options: GenerateChatOptions, directives: Directives): string {
	const text = lastUserText(options);
	switch (options.task) {
		case 'emotional_reason':
			return scriptedEmotion(text);
		case 'memory_extract':
			return scriptedMemories(text);
		case 'conversation_summary':
			return scriptedRecap(text);
		case 'conversation_title':
			return scriptedTitle(text);
		case 'reflection_deep':
			return scriptedReflection(options);
		default:
			return scriptedReply(text, directives);
	}
}

/** Words with their trailing whitespace, so joining the tokens restores the text exactly. */
function tokenize(text: string): string[] {
	return text.match(/\S+\s*|\s+/g) ?? [];
}

function abortError(): Error {
	return new DOMException('The operation was aborted.', 'AbortError');
}

function pause(ms: number, signal?: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		if (signal?.aborted) return reject(abortError());
		const onAbort = () => {
			clearTimeout(timer);
			reject(abortError());
		};
		const timer = setTimeout(() => {
			signal?.removeEventListener('abort', onAbort);
			resolve();
		}, ms);
		signal?.addEventListener('abort', onAbort, { once: true });
	});
}

export class FakeProvider implements AIProvider {
	constructor(readonly name: AIProviderName) {}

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
		if (options.signal?.aborted) throw abortError();
		const directives = parseDirectives(lastUserText(options));
		this.failIfAsked(options, directives);

		const content = scriptedContent(options, directives);
		const tokens = tokenize(content);
		const result: GenerateChatResult = {
			content,
			provider: this.name,
			model: options.model ?? 'fake',
			inputTokens: Math.ceil(
				options.messages.reduce((total, message) => total + message.content.length, 0) / 4
			),
			outputTokens: tokens.length,
			latencyMs: 1
		};

		// Only the visible reply is slowed or cut; helper calls stay quick so tests do too.
		const isReply = options.task === undefined || options.task === 'daily_chat';
		const delay =
			isReply && directives.has('slow') ? Number(directives.get('slow')) || DEFAULT_SLOW_MS : 0;
		const cut = isReply && directives.has('cut');
		const isAfterwards = options.task === 'conversation_title' || options.task === 'memory_extract';
		if (isAfterwards && directives.has('late')) {
			await pause(Number(directives.get('late')) || DEFAULT_SLOW_MS, options.signal);
		}

		if (!options.stream) {
			if (delay) await pause(delay, options.signal);
			if (cut) throw this.unavailable(options.model);
			return result;
		}
		return this.stream(tokens, result, { delay, cut, signal: options.signal });
	}

	private async *stream(
		tokens: string[],
		result: GenerateChatResult,
		{ delay, cut, signal }: { delay: number; cut: boolean; signal?: AbortSignal }
	): AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown> {
		for (const [index, token] of tokens.entries()) {
			if (cut && index === CUT_AFTER_TOKENS) throw this.unavailable(result.model);
			// Always yield to the event loop, as a network stream would.
			await pause(delay, signal);
			yield token;
		}
		return result;
	}

	private failIfAsked(options: GenerateChatOptions, directives: Directives): void {
		if (directives.get('down') === this.name) throw this.unavailable(options.model);
		const asked = directives.get('error');
		if (asked === undefined) return;
		const category = ERROR_CATEGORIES.find((name) => name === asked) ?? 'provider_unavailable';
		throw createProviderError({
			provider: this.name,
			model: options.model,
			category,
			status: CATEGORY_STATUS[category]
		});
	}

	private unavailable(model: string | undefined) {
		return createProviderError({
			provider: this.name,
			model,
			category: 'provider_unavailable',
			status: 503
		});
	}
}
