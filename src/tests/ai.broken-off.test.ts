import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MoondayConfig } from '../lib/server/config';
import { getConfig } from '../lib/server/config';
import { AIProviderError } from '../lib/server/ai/errors';
import { ClaudeProvider } from '../lib/server/ai/providers/claude';
import { GroqProvider } from '../lib/server/ai/providers/groq';
import { AIRouter } from '../lib/server/ai/router';
import type { GenerateChatOptions } from '../lib/server/ai/types';
import { createExecutionContext } from '../lib/server/capabilities';

const base = getConfig();
const provider = (name: 'claude' | 'groq') => ({
	...base.ai.providers[name],
	enabled: true,
	apiKey: 'invented',
	baseUrl: `https://${name}.example`
});
const config: MoondayConfig = {
	...base,
	ai: {
		...base.ai,
		fake: false,
		defaultProvider: 'groq',
		providers: { ...base.ai.providers, claude: provider('claude'), groq: provider('groq') }
	}
};
const request = {
	messages: [{ role: 'user', content: 'Hello' }],
	stream: true
} satisfies GenerateChatOptions;

const claude = {
	start: { type: 'message_start', message: { usage: { input_tokens: 3 } } },
	text: (text: string) => ({ type: 'content_block_delta', delta: { text } }),
	stop: { type: 'message_stop' },
	overloaded: { type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } }
};
const groq = {
	text: (content: string) => ({ choices: [{ delta: { content } }] }),
	stop: { choices: [{ delta: {}, finish_reason: 'stop' }] },
	failure: { error: { message: 'Over capacity', code: 'over_capacity' } }
};
const answerWith = (...events: unknown[]) =>
	new Response(
		events
			.map((event) => `data: ${typeof event === 'string' ? event : JSON.stringify(event)}\n\n`)
			.join('')
	);

async function read(reply: AsyncGenerator<unknown, { content: string }, unknown>) {
	const seen: unknown[] = [];
	while (true) {
		const { done, value } = await reply.next();
		if (done) return { seen, content: value.content };
		seen.push(value);
	}
}

describe('a reply that breaks off', () => {
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it.each([
		['Claude closes the stream', new ClaudeProvider(config), [claude.start, claude.text('Half')]],
		['Claude reports a failure', new ClaudeProvider(config), [claude.start, claude.overloaded]],
		['Groq closes the stream', new GroqProvider(config), [groq.text('Half')]],
		['Groq reports a failure', new GroqProvider(config), [groq.text('Half'), groq.failure]]
	])('is no finished one: %s', async (_, service, events) => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(answerWith(...events));
		const reply = await service.generateChat(request);
		await expect(read(reply)).rejects.toMatchObject({
			name: 'AIProviderError',
			category: 'provider_unavailable',
			retryable: true
		});
	});

	it('is not one that is complete while somebody in between keeps the connection open', async () => {
		const leftOpen = (...events: unknown[]) =>
			new Response(
				new ReadableStream({
					async start(controller) {
						controller.enqueue(new Uint8Array(await answerWith(...events).arrayBuffer()));
					}
				})
			);
		const fetched = vi.spyOn(globalThis, 'fetch');
		fetched.mockResolvedValueOnce(leftOpen(claude.start, claude.text('All of it'), claude.stop));
		fetched.mockResolvedValueOnce(leftOpen(groq.text('All of it'), groq.stop, '[DONE]'));
		for (const service of [new ClaudeProvider(config), new GroqProvider(config)]) {
			expect((await read(await service.generateChat(request))).content).toBe('All of it');
		}
	});

	it('is told from one that is complete', async () => {
		const fetched = vi.spyOn(globalThis, 'fetch');
		fetched.mockResolvedValueOnce(answerWith(claude.start, claude.text('All of it'), claude.stop));
		expect((await read(await new ClaudeProvider(config).generateChat(request))).content).toBe(
			'All of it'
		);
		for (const ending of [groq.stop, '[DONE]']) {
			fetched.mockResolvedValueOnce(answerWith(groq.text('All of it'), ending));
			expect((await read(await new GroqProvider(config).generateChat(request))).content).toBe(
				'All of it'
			);
		}
	});

	it('counts as broken when it is no JSON, whatever its status says', async () => {
		const page = () => new Response('<html>Down for maintenance</html>');
		vi.spyOn(globalThis, 'fetch').mockImplementation(async () => page());
		for (const service of [new GroqProvider(config), new ClaudeProvider(config)]) {
			await expect(service.generateChat({ ...request, stream: false })).rejects.toMatchObject({
				category: 'provider_unavailable',
				retryable: true
			});
		}
	});

	it('counts as broken when the service says so with its last word, or says nothing readable', async () => {
		const ending = { choices: [{ delta: {}, finish_reason: 'insufficient_system_resource' }] };
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(answerWith(groq.text('Half'), ending));
		await expect(read(await new GroqProvider(config).generateChat(request))).rejects.toMatchObject({
			category: 'provider_unavailable'
		});
		for (const body of ['null', '', '"ok"']) {
			vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body));
			await expect(
				new GroqProvider(config).generateChat({ ...request, stream: false })
			).rejects.toMatchObject({ category: 'provider_unavailable', retryable: true });
		}
	});

	it('shows that it goes on where there was no more room', async () => {
		const fetched = vi.spyOn(globalThis, 'fetch');
		fetched.mockResolvedValueOnce(
			answerWith(groq.text('And then'), { choices: [{ delta: {}, finish_reason: 'length' }] })
		);
		expect((await read(await new GroqProvider(config).generateChat(request))).content).toBe(
			'And then …'
		);
		fetched.mockResolvedValueOnce(
			answerWith(groq.text('And then'), {
				choices: [{ delta: {}, finish_reason: 'content_filter' }]
			})
		);
		expect((await read(await new GroqProvider(config).generateChat(request))).content).toBe(
			'And then …'
		);
		const full = { type: 'message_delta', delta: { stop_reason: 'max_tokens' } };
		fetched.mockResolvedValueOnce(
			answerWith(claude.start, claude.text('And then'), full, claude.stop)
		);
		const said = await read(await new ClaudeProvider(config).generateChat(request));
		expect(said).toEqual({ seen: ['And then', ' …'], content: 'And then …' });
	});

	it('is still written when the model asks for a tool in a way nobody understands', async () => {
		const asks = (name: string, args: string) =>
			Response.json({
				choices: [
					{
						finish_reason: 'tool_calls',
						message: {
							content: '',
							tool_calls: [{ id: '1', type: 'function', function: { name, arguments: args } }]
						}
					}
				]
			});
		const executionContext = createExecutionContext({
			capabilities: { tools: true, browser: true }
		});
		for (const first of [asks('web_search', '{"query": "tea'), asks('open_door', '{}')]) {
			const fetched = vi
				.spyOn(globalThis, 'fetch')
				.mockReset()
				.mockResolvedValueOnce(first)
				.mockResolvedValueOnce(answerWith(groq.text('Without it'), groq.stop));
			const reply = await new GroqProvider(config).generateChat({
				...request,
				enableWebSearch: true,
				executionContext
			});
			expect((await read(reply)).content).toBe('Without it');
			expect(String(fetched.mock.calls[1][1]?.body)).toContain('Answer without');
		}
	});

	it('goes to the next service as long as nothing was said', async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		const fetched = vi
			.spyOn(globalThis, 'fetch')
			.mockImplementation(async (input) =>
				String(input).includes('groq')
					? answerWith(groq.failure)
					: answerWith(claude.start, claude.text('Here instead'), claude.stop)
			);
		const reply = await new AIRouter(undefined, config).generateChat('daily_chat', request);
		expect(await read(reply)).toEqual({ seen: ['Here instead'], content: 'Here instead' });
		expect(fetched).toHaveBeenCalledTimes(2);
	});
});

describe('a service that does not answer', () => {
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});
	/** Takes the request, listens to nobody and says nothing. */
	const silent = () => new Promise<Response>(() => {});

	it('is given up after a while, and another one asked', async () => {
		vi.useFakeTimers();
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.spyOn(globalThis, 'fetch').mockImplementation((input) =>
			String(input).includes('claude')
				? silent()
				: Promise.resolve(Response.json({ choices: [{ message: { content: 'calm' } }] }))
		);
		const answer = new AIRouter(undefined, config).generateChat('emotional_reason', {
			messages: request.messages
		});
		await vi.advanceTimersByTimeAsync(9_000);
		const early = await Promise.race([answer, Promise.resolve('still waiting')]);
		expect(early).toBe('still waiting');
		await vi.advanceTimersByTimeAsync(1_500);
		expect((await answer).content).toBe('calm');
	});

	it('is a timeout when it falls silent in the middle, but not while nobody reads on', async () => {
		vi.useFakeTimers();
		let send: ReadableStreamDefaultController<Uint8Array>;
		const body = new ReadableStream<Uint8Array>({
			start: (controller) => void (send = controller)
		});
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body));
		const say = (event: unknown) =>
			send.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`));
		say(groq.text('One'));
		const reply = await new AIRouter(undefined, config).generateChat('daily_chat', request);
		expect((await reply.next()).value).toBe('One');
		await vi.advanceTimersByTimeAsync(10 * 60_000);
		say(groq.text(' two'));
		expect((await reply.next()).value).toBe(' two');
		const more = reply.next().catch((error: unknown) => error);
		await vi.advanceTimersByTimeAsync(46_000);
		expect(await more).toBeInstanceOf(AIProviderError);
		expect(await more).toMatchObject({ category: 'timeout', provider: 'groq' });
	});

	it('does not take a cancelled request for a late one', async () => {
		const controller = new AbortController();
		vi.spyOn(globalThis, 'fetch').mockImplementation(
			(_, init) =>
				new Promise((_, reject) =>
					init?.signal?.addEventListener('abort', () => reject(init.signal!.reason as Error))
				)
		);
		const answer = new AIRouter(undefined, config).generateChat('daily_chat', {
			...request,
			signal: controller.signal
		});
		controller.abort();
		await expect(answer).rejects.toMatchObject({ name: 'AbortError' });
	});
});
