import { describe, expect, it, vi } from 'vitest';
import { loadConfig, MoondayConfigError } from '../../config';
import { inspectStagingConfiguration } from '../../config/deployment';
import { parseEmotionResponse } from '../../emotion/classify';
import { AIProviderError } from '../errors';
import { checkProviderHealth } from '../health';
import { AIRouter } from '../router';
import type { ChatStreamChunk, GenerateChatResult } from '../types';

const router = () => new AIRouter(undefined, loadConfig({ MOONDAY_FAKE_AI: '1' }));
const ask = (content: string) => ({ messages: [{ role: 'user' as const, content }] });

async function collect(
	stream: AsyncGenerator<ChatStreamChunk, GenerateChatResult, unknown>
): Promise<{ tokens: ChatStreamChunk[]; result?: GenerateChatResult; error?: unknown }> {
	const tokens: ChatStreamChunk[] = [];
	try {
		while (true) {
			const next = await stream.next();
			if (next.done) return { tokens, result: next.value };
			tokens.push(next.value);
		}
	} catch (error) {
		return { tokens, error };
	}
}

describe('fake AI provider', () => {
	it('streams the same reply twice, with usage, and never touches the network', async () => {
		const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('no network'));
		const run = async () =>
			collect(await router().generateChat('daily_chat', { ...ask('A long day.'), stream: true }));

		const first = await run();
		const second = await run();

		expect(first.tokens.length).toBeGreaterThan(5);
		expect(first.tokens.join('')).toBe(first.result?.content);
		expect(first.result?.content).toContain('A long day.');
		expect(first.result).toMatchObject({ provider: 'groq', outputTokens: first.tokens.length });
		expect(first.result?.inputTokens).toBeGreaterThan(0);
		expect(second).toEqual(first);
		expect(fetchSpy).not.toHaveBeenCalled();
		fetchSpy.mockRestore();
	});

	it('answers in Indonesian when addressed in Indonesian', async () => {
		const result = await router().generateChat('daily_chat', ask('Aku lelah hari ini.'));
		expect(result.content).toContain('Aku mendengarkan');
	});

	it('reports the category it was asked to fail with, before any token', async () => {
		await expect(
			router().generateChat('daily_chat', {
				...ask('[[fake:error=rate_limit]] hi'),
				stream: true
			})
		).rejects.toMatchObject({ category: 'rate_limit', status: 429 });
		await expect(
			router().generateChat('daily_chat', ask('[[fake:error=authentication]] hi'))
		).rejects.toMatchObject({ category: 'authentication', status: 401 });
	});

	it('lets the router fall back when one provider is down', async () => {
		const result = await router().generateChat('daily_chat', ask('[[fake:down=groq]] hi'));
		expect(result.provider).toBe('kiwi');
		expect(result.content).not.toContain('fake:');
	});

	it('breaks a cut stream after some text', async () => {
		const { tokens, error, result } = await collect(
			await router().generateChat('daily_chat', { ...ask('[[fake:cut]] hello'), stream: true })
		);
		expect(tokens.length).toBe(4);
		expect(error).toBeInstanceOf(AIProviderError);
		expect(result).toBeUndefined();
	});

	it('slows a reply down and stops at once when it is cancelled', async () => {
		const controller = new AbortController();
		// The router waits for the first word, so that another service can step in until then.
		const startedAt = Date.now();
		const stream = await router().generateChat('daily_chat', {
			...ask('[[fake:slow=30]] hello'),
			stream: true,
			signal: controller.signal
		});
		await stream.next();
		expect(Date.now() - startedAt).toBeGreaterThanOrEqual(25);

		const next = stream.next();
		controller.abort();
		await expect(next).rejects.toMatchObject({ name: 'AbortError' });
	});

	it('returns parseable output for the structured tasks', async () => {
		const emotion = await router().generateChat(
			'emotional_reason',
			ask('I feel overwhelmed, please remember that I prefer mornings')
		);
		expect(parseEmotionResponse(emotion.content)).toMatchObject({
			primaryEmotion: 'overwhelmed',
			shouldStoreMemory: true
		});

		const memories = await router().generateChat(
			'memory_extract',
			ask('Recent context:\n\nNew user message:\nPlease remember that I prefer mornings.')
		);
		expect(JSON.parse(memories.content)).toEqual([
			expect.objectContaining({ content: 'I prefer mornings.', type: 'preference' })
		]);

		const reflection = await router().generateChat('reflection_deep', {
			messages: [
				{ role: 'system', content: 'Return a JSON object.' },
				{ role: 'user', content: 'data' }
			]
		});
		expect(Object.keys(JSON.parse(reflection.content))).toEqual([
			'moodSummary',
			'emotionalSummary',
			'importantEvents',
			'suggestedFocus'
		]);
	});

	it('reports every provider as available without probing it', async () => {
		const fetchSpy = vi.fn();
		const health = await checkProviderHealth({
			provider: 'groq',
			config: loadConfig({ MOONDAY_FAKE_AI: '1' }),
			fetch: fetchSpy
		});
		expect(health.status).toBe('available');
		expect(fetchSpy).not.toHaveBeenCalled();
	});
});

describe('fake AI provider guard', () => {
	it('is off unless the flag is set, and then ignores real keys', () => {
		expect(loadConfig({}).ai.fake).toBe(false);
		expect(loadConfig({ MOONDAY_FAKE_AI: 'false' }).ai.fake).toBe(false);

		const config = loadConfig({ MOONDAY_FAKE_AI: '1', GROQ_API_KEY: 'a-real-key' });
		expect(config.ai.fake).toBe(true);
		expect(JSON.stringify(config)).not.toContain('a-real-key');
		expect(config.warnings.join(' ')).toContain('MOONDAY_FAKE_AI');
	});

	it.each([
		{ APP_ENV: 'production' },
		{ APP_ENV: 'staging' },
		{ APP_ENV: 'Staging' },
		{ NODE_ENV: 'production' }
	])('refuses to load the configuration with %o', (environment) => {
		expect(() => loadConfig({ MOONDAY_FAKE_AI: '1', ...environment })).toThrow(MoondayConfigError);
	});

	it('is reported by the staging validation', () => {
		const codes = inspectStagingConfiguration({ source: { MOONDAY_FAKE_AI: '1' } }).map(
			(issue) => issue.code
		);
		expect(codes).toContain('FAKE_PROVIDER');
	});

	it('stops the server from starting', async () => {
		vi.resetModules();
		vi.doMock('$env/dynamic/private', () => ({
			env: { MOONDAY_FAKE_AI: '1', APP_ENV: 'staging' }
		}));
		try {
			const { init } = await import('../../../../hooks.server');
			await expect(init()).rejects.toThrow('MOONDAY_FAKE_AI');
		} finally {
			vi.doUnmock('$env/dynamic/private');
			vi.resetModules();
		}
	});
});
