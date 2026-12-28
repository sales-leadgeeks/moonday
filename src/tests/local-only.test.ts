import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import net from 'node:net';
import tls from 'node:tls';
import { isNotNull } from 'drizzle-orm';
import { apiEvent } from './helpers/api-event';
import { databaseAvailable } from './helpers/database';

/**
 * The promise of MOONDAY_LOCAL_ONLY, with every key and service set up as if they were wanted: a whole
 * conversation happens, and no request goes anywhere but to the model on this machine.
 */
const ollama = await vi.hoisted(async () => {
	const { startOllama } = await import('./helpers/ollama-server');
	return startOllama();
});
vi.mock('$env/dynamic/private', async (importOriginal) =>
	(await import('./helpers/env-mock')).mockPrivateEnv(
		(await importOriginal()) as { env: Record<string, string | undefined> },
		{
			MOONDAY_LOCAL_ONLY: 'true',
			OLLAMA_BASE_URL: ollama.url,
			OLLAMA_MODEL: 'moon-local',
			DEFAULT_AI_PROVIDER: 'groq',
			DEFAULT_AI_MODEL: 'openai/gpt-oss-20b',
			GROQ_API_KEY: 'a-groq-key',
			DEEPSEEK_API_KEY: 'a-deepseek-key',
			ANTHROPIC_API_KEY: 'a-claude-key',
			KIWI_API_KEY: 'a-kiwi-key',
			TAVILY_API_KEY: 'a-tavily-key',
			BRAVE_SEARCH_API_KEY: 'a-brave-key',
			SEARXNG_BASE_URL: 'http://127.0.0.1:9',
			KOKORO_TTS_URL: 'https://voices.example.com',
			ENABLE_VECTOR_SEARCH: 'true'
		}
	)
);
const transformers = vi.hoisted(() => ({
	env: { backends: { onnx: {} } } as Record<string, unknown>,
	LogLevel: { ERROR: 3 },
	pipeline: async () => {
		throw new Error('The model is not in the cache.');
	}
}));
vi.mock('@huggingface/transformers', () => transformers);
const names = vi.hoisted(() => ({ standsFor: null as string[] | null }));
vi.mock('node:dns/promises', async (importOriginal) => {
	const real = await importOriginal<typeof import('node:dns/promises')>();
	const lookup = async (...asked: Parameters<typeof real.lookup>) =>
		names.standsFor?.map((address) => ({ address, family: address.includes(':') ? 6 : 4 })) ??
		real.lookup(...asked);
	return { ...real, lookup };
});

import { settleBackground } from '../lib/server/background';
import { createExecutionContext } from '../lib/server/capabilities';
import { getConfig, loadConfig } from '../lib/server/config';
import { aiRouter } from '../lib/server/ai/router';
import { checkConfiguredProviderHealth } from '../lib/server/ai/health';
import { configureEmbeddingRuntime } from '../lib/server/ai/embeddings';
import { closeDatabase, db } from '../lib/server/db/client';
import { aiProviderLogs, conversations, messages, users } from '../lib/server/db/schema';
import { createPostgresDatabase } from '../lib/server/db/connect';
import { assertLocalDatabase, isLocalHost } from '../lib/server/net/outbound';
import { fetchPublicPage } from '../lib/server/net/public-fetch';
import { describeAiOffer, describeExternalServices } from '../lib/server/privacy';
import { resetRateLimits } from '../lib/server/rateLimiter';
import { deepRead, executeTool } from '../lib/server/tools/browser';
import { PROVIDER_NAMES } from '../lib/config/provider-defaults';
import { POST as chat } from '../routes/api/chat/+server';
import { POST as preview } from '../routes/api/context-preview/+server';
import { POST as speak } from '../routes/api/speech/+server';
import { POST as transcribe } from '../routes/api/transcribe/+server';

const fetchSpy = vi.spyOn(globalThis, 'fetch');
const connectSpies = [vi.spyOn(net, 'connect'), vi.spyOn(tls, 'connect')];
/** Where sockets were opened to, by the page reader or anything else that brings its own. */
const connected = () => [
	...new Set(
		connectSpies.flatMap((spy) =>
			spy.mock.calls.map(([to]) => {
				const { host, port } = to as { host?: string; port?: number | string };
				return `http://${host}:${port}`;
			})
		)
	)
];
const visited = () => [
	...new Set(fetchSpy.mock.calls.map(([input]) => new URL(String(input)).origin))
];
const browsing = createExecutionContext({ capabilities: { tools: true, browser: true } });

describe('MOONDAY_LOCAL_ONLY', () => {
	beforeEach(() => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.spyOn(console, 'error').mockImplementation(() => {});
		fetchSpy.mockClear();
		for (const spy of connectSpies) spy.mockClear();
		ollama.requests.length = 0;
		resetRateLimits();
	});
	afterAll(async () => {
		await ollama.stop();
		await closeDatabase();
	});

	it('leaves only the local model, whatever else is set up', async () => {
		const { ai } = getConfig();
		expect(ai).toMatchObject({ defaultProvider: 'ollama', defaultModel: 'moon-local' });
		// The keys are not even kept.
		expect(JSON.stringify(ai)).not.toMatch(/a-\w+-key/);
		expect(describeAiOffer()).toEqual({
			localOnly: true,
			usual: 'ollama',
			deeper: 'ollama',
			providers: [{ name: 'ollama', label: 'Ollama', model: 'moon-local', searchesWeb: false }],
			dictation: false
		});
		expect(await describeExternalServices()).toMatchObject({
			voiceElsewhere: null,
			localOnly: true,
			ai: ['Ollama'],
			webSearch: [],
			transcription: null,
			videos: []
		});
	});

	it('does not start when the switch is not understood', () => {
		expect(() => loadConfig({ MOONDAY_LOCAL_ONLY: 'yes please' })).toThrow(/MOONDAY_LOCAL_ONLY/);
	});

	it.each(PROVIDER_NAMES.filter((name) => name !== 'ollama'))(
		'does not ask %s, even by name',
		async (provider) => {
			await expect(
				aiRouter.generateChat('daily_chat', {
					provider,
					messages: [{ role: 'user', content: 'Hello' }]
				})
			).rejects.toThrow('only the model on this machine answers');
			expect(fetchSpy).not.toHaveBeenCalled();
		}
	);

	it('does not search, read pages, preview links, transcribe, or speak elsewhere', async () => {
		await expect(
			executeTool('web_search', { query: 'moon tonight' }, browsing)
		).resolves.not.toContain('http');
		await expect(deepRead('https://example.com/', browsing)).rejects.toThrow('MOONDAY_LOCAL_ONLY');
		await expect(fetchPublicPage('https://example.com/')).rejects.toThrow('MOONDAY_LOCAL_ONLY');

		const link = await preview(
			apiEvent('POST', '/api/context-preview', { url: 'https://example.com/', confirmed: true })
		);
		expect(link.status).toBe(403);
		expect(await link.json()).toMatchObject({ error: { code: 'LOCAL_ONLY' } });

		const recording = apiEvent('POST', '/api/transcribe');
		expect((await transcribe(recording)).status).toBe(503);
		const speech = apiEvent('POST', '/api/speech', { text: 'Good night.', lang: 'en-us' });
		expect((await speak(speech)).status).toBe(503);

		await checkConfiguredProviderHealth();
		expect(visited()).toEqual([ollama.url]);
		expect(connected().filter((address) => address !== ollama.url)).toEqual([]);
	});

	it('does not open a database that is somewhere else', async () => {
		/** Only what the driver would connect to counts, and that is not always what the URL says. */
		const open = async (url: string) => {
			const { hosts, close } = createPostgresDatabase(url);
			try {
				await assertLocalDatabase(hosts!);
			} finally {
				await close();
			}
		};
		await expect(open('postgres://me:secret@1.1.1.1:5432/moonday')).rejects.toThrow(
			'is at 1.1.1.1,'
		);
		await expect(open('postgres://me@localhost:5432/moonday')).resolves.toBeUndefined();
		vi.stubEnv('PGHOST', '1.1.1.1');
		await expect(open('postgres:///moonday')).rejects.toThrow('is at 1.1.1.1,');
		vi.unstubAllEnvs();
	});

	it.each([
		['127.0.0.1', true],
		['192.168.1.20', true],
		['100.100.3.4', true],
		['::1', true],
		['fd12::1', true],
		['::ffff:10.0.0.7', true],
		['8.8.8.8', false],
		['::ffff:8.8.8.8', false],
		['64:ff9b::808:808', false],
		['2002:808:808::1', false],
		['198.18.0.1', false]
	])('takes %s for local: %s', async (address, expected) => {
		expect(await isLocalHost(address)).toBe(expected);
	});

	it('takes a name for local only when everything it stands for is', async () => {
		names.standsFor = ['192.168.1.20', '8.8.8.8'];
		expect(await isLocalHost('model.example.test')).toBe(false);
		names.standsFor = ['192.168.1.20', 'fd12::1'];
		expect(await isLocalHost('model.example.test')).toBe(true);
		names.standsFor = null;
	});

	it('does not download the model that recalls by meaning', async () => {
		await configureEmbeddingRuntime();
		expect(transformers.env.allowRemoteModels).toBe(false);
	});

	it.skipIf(!databaseAvailable)(
		'holds a whole conversation, side jobs included, without leaving',
		async () => {
			await db.delete(users);
			await db.delete(aiProviderLogs);
			const response = await chat(
				apiEvent('POST', '/api/chat', {
					// A tab from before the switch was turned on still asks for its old choice, and for the web.
					provider: 'groq',
					enableWebSearch: true,
					message: 'I want to learn to bake bread this winter, please remember that.'
				})
			);
			expect(response.status).toBe(200);
			expect(await response.text()).toContain('machine ');
			await settleBackground();

			const [conversation] = await db.select().from(conversations);
			// The conversation opens with a greeting that nobody was asked for.
			const replies = await db.select().from(messages).where(isNotNull(messages.model));
			expect(conversation.title).toBe('An evening at home');
			expect(replies).toHaveLength(1);
			expect(replies[0]).toMatchObject({ provider: 'ollama', model: 'moon-local' });

			const attempts = await db.select().from(aiProviderLogs);
			expect(new Set(attempts.map(({ provider }) => provider))).toEqual(new Set(['ollama']));
			expect(attempts.map(({ requestType }) => requestType)).toEqual(
				expect.arrayContaining([
					'daily_chat',
					'emotional_reason',
					'conversation_title',
					'memory_extract'
				])
			);
			expect(visited()).toEqual([ollama.url]);
			for (const { headers } of ollama.requests) expect(headers.authorization).toBeUndefined();
			expect(connected().filter((address) => address !== ollama.url)).toEqual([]);
		}
	);
});
