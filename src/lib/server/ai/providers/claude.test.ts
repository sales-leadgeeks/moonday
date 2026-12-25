import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../../config';
import type { GenerateChatOptions } from '../types';
import { ClaudeProvider } from './claude';

type Body = {
	model: string;
	system?: string;
	messages: Array<{ role: string; content: unknown }>;
	max_tokens: number;
	output_config?: { effort: string };
	stream?: boolean;
	[field: string]: unknown;
};

/** What the service refuses with a 400, by its documentation of December 2026. */
function complaint(body: Body): string | null {
	for (const field of ['temperature', 'top_p', 'top_k']) {
		if (field in body) return `${field}: not supported on this model`;
	}
	if (body.messages.length === 0) return 'messages: at least one message is required';
	if (body.messages[0].role !== 'user') return 'messages: first message must use the "user" role';
	if (body.messages.at(-1)!.role !== 'user') return 'messages: prefill is not supported';
	if (body.messages.some(({ role }) => role === 'system'))
		return 'messages: unexpected role "system"';
	if (body.output_config && /-4-5/.test(body.model)) return 'effort: not supported on this model';
	return null;
}

const sent: Body[] = [];
/** It thinks first, unless there is no room left for the answer then. */
function answerWith(texts: string[], stopReason = 'end_turn') {
	vi.stubGlobal(
		'fetch',
		vi.fn(async (_: unknown, init: RequestInit) => {
			const body = JSON.parse(String(init.body)) as Body;
			sent.push(body);
			const wrong = complaint(body);
			if (wrong) return Response.json({ error: { message: wrong } }, { status: 400 });
			if (!body.stream) {
				return Response.json({
					content: [
						{ type: 'thinking', thinking: '', signature: 'x' },
						...texts.map((text) => ({ type: 'text', text }))
					],
					stop_reason: stopReason,
					usage: { input_tokens: 3, output_tokens: 5 }
				});
			}
			const events = [
				{ type: 'message_start', message: { usage: { input_tokens: 3 } } },
				{ type: 'content_block_start', index: 0, content_block: { type: 'thinking' } },
				{ type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: '…' } },
				{
					type: 'content_block_delta',
					index: 0,
					delta: { type: 'signature_delta', signature: 'x' }
				},
				...texts.map((text) => ({
					type: 'content_block_delta',
					index: 1,
					delta: { type: 'text_delta', text }
				})),
				{ type: 'message_delta', delta: { stop_reason: stopReason }, usage: { output_tokens: 5 } },
				{ type: 'message_stop' }
			];
			return new Response(events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(''));
		})
	);
}

const provider = new ClaudeProvider(
	loadConfig({ DATABASE_URL: 'pglite:memory', ANTHROPIC_API_KEY: 'invented' })
);
const conversation: GenerateChatOptions['messages'] = [
	{ role: 'system', content: 'Be kind.' },
	{ role: 'assistant', content: 'Hello! How are you?' },
	{ role: 'user', content: 'Fine.' }
];

async function read(options: Partial<GenerateChatOptions> = {}) {
	const reply = await provider.generateChat({
		messages: conversation,
		temperature: 0.9,
		...options,
		stream: true
	});
	let text = '';
	for await (const token of reply) text += token;
	return text;
}

describe('requests to Claude', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		sent.length = 0;
	});

	it('are accepted, and what it thinks is no part of the answer', async () => {
		answerWith(['I am ', 'glad.']);
		expect(await read()).toBe('I am glad.');
		const whole = await provider.generateChat({ messages: conversation, temperature: 0.1 });
		expect(whole).toMatchObject({ content: 'I am glad.', inputTokens: 3, outputTokens: 5 });
		expect(sent).toHaveLength(2);
		for (const { system, messages } of sent) {
			expect(system).toBe('Be kind.');
			expect(messages.map(({ role }) => role)).toEqual(['user', 'assistant', 'user']);
			expect(messages[1].content).toBe('Hello! How are you?');
		}
	});

	it('leave room to think, and take more time only for a look back at a day', async () => {
		answerWith(['ok']);
		await provider.generateChat({
			messages: conversation,
			maxTokens: 32,
			task: 'conversation_title'
		});
		await provider.generateChat({ messages: conversation, task: 'reflection_deep' });
		expect(sent.map(({ max_tokens }) => max_tokens)).toEqual([8_032, 12_096]);
		expect(sent.map(({ output_config }) => output_config?.effort)).toEqual(['low', 'medium']);
	});

	it.each(['claude-haiku-4-5', 'claude-sonnet-4-5-20250929', 'claude-opus-4-5'])(
		'say nothing about effort to %s, which does not know it',
		async (model) => {
			answerWith(['ok']);
			expect(await read({ model })).toBe('ok');
			expect(sent[0]).toMatchObject({ model, max_tokens: 4_096 });
		}
	);

	it.each(['claude-sonnet-5', 'claude-sonnet-4-6', 'claude-opus-5-6', 'claude-haiku-5-5'])(
		'ask %s to be quick',
		async (model) => {
			answerWith(['ok']);
			await read({ model });
			expect(sent[0].output_config).toEqual({ effort: 'low' });
		}
	);

	it('do not take a refusal for an answer, whole or half said', async () => {
		answerWith(['I can'], 'refusal');
		const refusal = { category: 'provider_unavailable', detail: 'The model declined to answer.' };
		await expect(provider.generateChat({ messages: conversation })).rejects.toMatchObject(refusal);
		await expect(read()).rejects.toMatchObject(refusal);
	});

	it('show a photo before the words about it', async () => {
		answerWith(['A cat.']);
		await read({
			messages: [
				{
					role: 'user',
					content: 'What is this?',
					images: [{ mediaType: 'image/png', data: 'aW52ZW50ZWQ=' }]
				}
			]
		});
		expect(sent[0].messages[0].content).toEqual([
			{ type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'aW52ZW50ZWQ=' } },
			{ type: 'text', text: 'What is this?' }
		]);
	});
});
