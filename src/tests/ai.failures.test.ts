import { afterEach, describe, expect, it, vi } from 'vitest';
import { createProviderError, type ProviderErrorCategory } from '../lib/server/ai/errors';
import { DeepSeekProvider } from '../lib/server/ai/providers/deepseek';
import { GroqProvider } from '../lib/server/ai/providers/groq';
import { AIRouter } from '../lib/server/ai/router';
import type { AIProviderName, RoutingTaskType } from '../lib/server/ai/types';
import { classifyChatTurnError, httpStatusForChatTurnError } from '../lib/server/chat/errors';
import { loadConfig } from '../lib/server/config';

const config = loadConfig({
	DATABASE_URL: 'pglite:memory',
	GROQ_API_KEY: 'invented',
	ANTHROPIC_API_KEY: 'invented',
	DEEPSEEK_API_KEY: 'invented'
});
const messages = [{ role: 'user' as const, content: 'Hello' }];

afterEach(() => vi.unstubAllGlobals());

describe('a service that does not answer', () => {
	it.each<[ProviderErrorCategory, string, number]>([
		['not_configured', 'PROVIDER_AUTH_ERROR', 401],
		['authentication', 'PROVIDER_AUTH_ERROR', 401],
		['billing', 'PROVIDER_BILLING_ERROR', 402],
		['model_unavailable', 'MODEL_UNAVAILABLE', 503],
		['rate_limit', 'AI_PROVIDER_RATE_LIMIT', 429],
		['timeout', 'AI_PROVIDER_TIMEOUT', 504],
		['provider_unavailable', 'AI_PROVIDER_UNAVAILABLE', 503],
		['invalid_request', 'AI_PROVIDER_REJECTED', 502]
	])('is told apart by the kind of failure alone: %s', (category, code, status) => {
		// Without a status, as when time ran out here or a stream broke off.
		const told = classifyChatTurnError(createProviderError({ provider: 'groq', category }));
		expect(told.code).toBe(code);
		expect(httpStatusForChatTurnError(told.code)).toBe(status);
		expect(told.message).not.toMatch(/unexpected/i);
	});

	it.each([
		{ status: 413, detail: 'Request too large for model in organization' },
		{ status: 400, detail: 'This model has a maximum context length of 8192 tokens.' },
		{ status: 400, detail: 'prompt is too long: 210000 tokens > 200000 maximum' },
		{ status: 400, detail: 'Please reduce the length of the messages or completion.' },
		{ status: 400, detail: '{"error":{"code":"context_length_exceeded"}}' }
	])('says when it was too much to read: $detail', (options) => {
		const told = classifyChatTurnError(createProviderError({ provider: 'groq', ...options }));
		expect(told.code).toBe('CONTEXT_TOO_LARGE');
	});

	const routerThatRefuses = (refusing: AIProviderName, category: ProviderErrorCategory) => {
		const router = new AIRouter(undefined, config);
		const providers = (
			router as unknown as { providers: Record<string, { generateChat: unknown }> }
		).providers;
		for (const [name, provider] of Object.entries(providers)) {
			provider.generateChat = async () => {
				if (name === refusing) throw createProviderError({ provider: refusing, category });
				return { content: 'ok', provider: name, model: 'test' };
			};
		}
		return router;
	};

	it.each<[RoutingTaskType, ProviderErrorCategory]>([
		['emotional_reason', 'invalid_request'],
		['emotional_reason', 'authentication'],
		['reflection_deep', 'billing'],
		['reflection_deep', 'model_unavailable']
	])(
		'is replaced by the next one for %s after %s, because nobody would notice',
		async (task, category) => {
			const answer = await routerThatRefuses('claude', category).generateChat(task, { messages });
			expect(answer.provider).toBe('groq');
		}
	);

	it('is replaced when it answers without a word, whether in one piece or as it writes', async () => {
		const router = new AIRouter(undefined, config);
		const { providers } = router as unknown as {
			providers: Record<string, { generateChat: unknown }>;
		};
		for (const [name, provider] of Object.entries(providers)) {
			const result = { content: name === 'groq' ? '' : 'ok', provider: name, model: 'test' };
			provider.generateChat = async ({ stream }: { stream?: boolean }) =>
				stream
					? (async function* () {
							yield result.content;
							return result;
						})()
					: result;
		}
		expect((await router.generateChat('daily_chat', { messages })).content).toBe('ok');
		const said: unknown[] = [];
		for await (const part of await router.generateChat('daily_chat', { messages, stream: true })) {
			said.push(part);
		}
		expect(said).toEqual(['ok']);
	});

	it('is not replaced in a reply, where somebody can put it right, nor when it was chosen', async () => {
		const router = routerThatRefuses('groq', 'authentication');
		await expect(router.generateChat('daily_chat', { messages })).rejects.toMatchObject({
			category: 'authentication'
		});
		await expect(
			router.generateChat('emotional_reason', { messages, provider: 'groq' })
		).rejects.toMatchObject({ category: 'authentication' });
	});
});

describe('models that think before they answer', () => {
	const ask = async (provider: GroqProvider | DeepSeekProvider, options = {}) => {
		const fetch = vi.fn(async (...request: [unknown, RequestInit]) =>
			Response.json({ choices: [{ message: { content: request.length ? 'ok' : '' } }] })
		);
		vi.stubGlobal('fetch', fetch);
		await provider.generateChat({ messages, ...options });
		return JSON.parse(String(fetch.mock.calls[0][1].body)) as Record<string, unknown>;
	};

	it('have room for more than the few words that were asked for', async () => {
		const groq = new GroqProvider(config);
		expect(await ask(groq, { maxTokens: 32 })).toMatchObject({
			model: 'openai/gpt-oss-20b',
			max_tokens: 1_032,
			reasoning_effort: 'low'
		});
		expect(await ask(groq)).toMatchObject({ max_tokens: 2_048 });
		expect(await ask(groq, { model: 'llama-3.3-70b-versatile' })).not.toHaveProperty(
			'reasoning_effort'
		);
	});

	it('do not when it would cost a character its temperature', async () => {
		expect(await ask(new DeepSeekProvider(config), { temperature: 0.9 })).toMatchObject({
			temperature: 0.9,
			thinking: { type: 'disabled' }
		});
	});
});
