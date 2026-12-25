import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { startOllama } from '../../../../tests/helpers/ollama-server';
import { classifyChatTurnError } from '../../chat/errors';
import { loadConfig } from '../../config';
import { checkProviderHealth } from '../health';
import type { ChatMessage, GenerateChatOptions } from '../types';
import { OllamaProvider } from './ollama';

const environment = vi.hoisted(() => ({}) as Record<string, string | undefined>);
vi.mock('$env/dynamic/private', () => ({ env: environment }));

let ollama: Awaited<ReturnType<typeof startOllama>>;
beforeAll(async () => {
	ollama = await startOllama();
});
afterAll(() => ollama.stop());
beforeEach(() => {
	ollama.requests.length = 0;
	for (const key of Object.keys(environment)) delete environment[key];
});

const HELLO: ChatMessage[] = [
	{ role: 'system', content: 'Be kind.' },
	{ role: 'user', content: 'The kettle sings again.' }
];
const configFor = (model: string, source: Record<string, string> = {}) =>
	loadConfig({ OLLAMA_BASE_URL: ollama.url, OLLAMA_MODEL: model, ...source });
const ask = (model: string, options: Partial<GenerateChatOptions> = {}, source = {}) =>
	new OllamaProvider(configFor(model, source)).generateChat({
		messages: HELLO,
		...options,
		stream: false
	});

async function read(model: string, signal?: AbortSignal) {
	const stream = await new OllamaProvider(configFor(model)).generateChat({
		messages: HELLO,
		signal,
		stream: true
	});
	const tokens: unknown[] = [];
	for (;;) {
		const { done, value } = await stream.next();
		if (done) return { tokens, result: value };
		tokens.push(value);
	}
}

describe('a local model through Ollama', () => {
	it('sends the conversation with room to read it in, and no key', async () => {
		const result = await ask('moon-local', {}, { OLLAMA_CONTEXT_TOKENS: '16384' });

		expect(result).toMatchObject({
			content: 'Your own machine read: The kettle sings again.',
			provider: 'ollama',
			model: 'moon-local',
			inputTokens: 21,
			outputTokens: 8
		});
		expect(ollama.requests.map(({ path }) => path)).toEqual(['/api/show', '/api/chat']);
		const { headers, body } = ollama.requests[1];
		expect(headers.authorization).toBeUndefined();
		expect(body).toMatchObject({
			model: 'moon-local',
			stream: false,
			think: false,
			options: { num_ctx: 16384, num_predict: 2048, temperature: 0.7 }
		});
		expect(body.messages).toEqual(HELLO);
	});

	it('streams the answer whatever pieces it arrives in', async () => {
		const { tokens, result } = await read('moon-local');
		expect(tokens.length).toBeGreaterThan(4);
		expect(tokens.join('')).toBe('Your own machine read: The kettle sings again.');
		expect(result).toMatchObject({ content: tokens.join(''), inputTokens: 21, outputTokens: 8 });
	});

	it('does not take half an answer for a whole one', async () => {
		await expect(read('moon-breaks')).rejects.toMatchObject({
			category: 'provider_unavailable',
			retryable: true
		});
		await expect(read('moon-stops')).rejects.toMatchObject({ category: 'provider_unavailable' });
	});

	it('stops the model when the reader goes', async () => {
		const before = ollama.disconnects;
		const controller = new AbortController();
		const stream = await new OllamaProvider(configFor('moon-local')).generateChat({
			messages: HELLO,
			signal: controller.signal,
			stream: true
		});
		await stream.next();
		controller.abort();
		await expect(stream.next().then(() => stream.next())).rejects.toMatchObject({
			name: 'AbortError'
		});
		await vi.waitFor(() => expect(ollama.disconnects).toBe(before + 1));
	});

	it('says how to get a model that is not there', async () => {
		await expect(ask('moon-missing')).rejects.toMatchObject({
			status: 404,
			category: 'model_unavailable',
			message: expect.stringContaining('ollama pull moon-missing')
		});
	});

	it('says when Ollama is not running, and has the chat say it too', async () => {
		const failure = await ask(
			'moon-local',
			{},
			{ OLLAMA_BASE_URL: 'http://someone:secret@127.0.0.1:9' }
		).catch((error: unknown) => error);
		expect(failure).toMatchObject({ category: 'provider_unavailable', retryable: true });
		expect(classifyChatTurnError(failure)).toMatchObject({
			code: 'LOCAL_MODEL_UNAVAILABLE',
			message: 'Ollama does not answer at 127.0.0.1:9. Is it running?'
		});
	});

	it('never sends a word to a model that runs in the cloud of Ollama', async () => {
		await expect(ask('moon-cloud')).rejects.toMatchObject({
			category: 'invalid_request',
			message: expect.stringContaining('not on your machine')
		});
		expect(ollama.requests.map(({ path }) => path)).toEqual(['/api/show']);
		expect(JSON.stringify(ollama.requests)).not.toContain('kettle');
	});

	it('shows pictures only to a model that can see', async () => {
		const messages: ChatMessage[] = [
			{ ...HELLO[1], images: [{ mediaType: 'image/png', data: 'aGk=' }] }
		];
		await ask('moon-eyes', { messages });
		expect(ollama.requests[1].body.messages).toEqual([{ ...HELLO[1], images: ['aGk='] }]);

		ollama.requests.length = 0;
		await expect(ask('moon-local', { messages })).rejects.toMatchObject({
			message: expect.stringContaining('cannot look at pictures')
		});
		expect(ollama.requests.map(({ path }) => path)).toEqual(['/api/show']);
	});

	it('refuses an address outside this machine and network', async () => {
		const fetch = vi.spyOn(globalThis, 'fetch');
		await expect(
			ask('moon-local', {}, { OLLAMA_BASE_URL: 'http://1.1.1.1:11434' })
		).rejects.toMatchObject({ message: expect.stringContaining('1.1.1.1') });
		expect(fetch).not.toHaveBeenCalled();
		fetch.mockRestore();
	});

	it('refuses to go through a proxy, which would see every word', async () => {
		environment.HTTP_PROXY = 'http://127.0.0.1:9';
		// Where these tests run it may be set as well, and it would win.
		vi.stubEnv('no_proxy', undefined);
		environment.NO_PROXY = 'localhost,127.0.0.0/8';
		await expect(ask('moon-local')).rejects.toMatchObject({
			message: expect.stringContaining('Add 127.0.0.1 to NO_PROXY')
		});
		expect(ollama.requests).toEqual([]);
		environment.NO_PROXY = 'example.test, 127.0.0.1';
		await expect(ask('moon-local')).resolves.toMatchObject({ provider: 'ollama' });
	});

	it('tells the doctor which models can be used', async () => {
		const health = await checkProviderHealth({
			provider: 'ollama',
			config: configFor('moon-local')
		});
		expect(health).toMatchObject({ status: 'available' });
		expect(health.models).toContain('moon-local:latest');
		expect(health.models).not.toContain('moon-cloud:latest');
		await expect(
			checkProviderHealth({ provider: 'ollama', config: configFor('moon-cloud') })
		).resolves.toMatchObject({
			status: 'model_unavailable'
		});
	});
});
