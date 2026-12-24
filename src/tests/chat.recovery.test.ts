import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatStore, type ChatMessage } from '$lib/stores/chat.svelte';
import { uiStore } from '$lib/stores/ui.svelte';
import {
	installFakeRaf,
	mockFetchStreaming,
	sseBody,
	type SseOptions
} from './helpers/chat-stream';

const AT = '2026-01-01T00:00:00.000Z';
const TOKENS = ['I ', 'hear ', 'you.'];

const saved = (id: string, role: 'user' | 'assistant', content: string): ChatMessage => ({
	id,
	role,
	content,
	persisted: true,
	createdAt: AT
});

function newStore(messages: ChatMessage[] = []) {
	const store = new ChatStore();
	store.activeId = 'conv-1';
	store.conversations = [
		{ id: 'conv-1', title: 'Test', activeCharacterId: 'friendly', createdAt: AT, updatedAt: AT }
	];
	store.messages['conv-1'] = messages;
	return store;
}

const thread = (store: ChatStore) =>
	(store.messages['conv-1'] ?? []).map(({ role, content }) => `${role}: ${content}`);

const requests = () =>
	vi.mocked(globalThis.fetch).mock.calls.map(([url, init]) => ({
		url: String(url),
		body: init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : undefined
	}));

const sse = (options: SseOptions) => new Response(sseBody(options), { status: 200 });
const page = (messages: ChatMessage[]) =>
	new Response(JSON.stringify({ messages, hasMore: false }), { status: 200 });

describe('loading conversations again', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('clears what is on screen when the server has nothing any more', async () => {
		const fresh = {
			id: 'conv-2',
			title: null,
			activeCharacterId: 'friendly',
			createdAt: AT,
			updatedAt: AT
		};
		vi.stubGlobal(
			'fetch',
			vi.fn(async (_url: string, init?: RequestInit) =>
				init?.method === 'POST'
					? Response.json({ conversation: fresh, messages: [] })
					: Response.json({ conversations: [], messages: {} })
			)
		);
		const store = newStore([saved('m1', 'user', 'This was deleted.')]);
		await store.reload();
		expect(store.conversations.map(({ id }) => id)).toEqual(['conv-2']);
		expect(Object.keys(store.messages)).toEqual(['conv-2']);
		expect(store.activeId).toBe('conv-2');
	});
});

describe('chat recovery', () => {
	beforeEach(() => {
		uiStore.reset();
		installFakeRaf();
		vi.spyOn(console, 'error').mockImplementation(() => {});
	});
	afterEach(() => {
		vi.restoreAllMocks();
		uiStore.reset();
	});

	it('ignores a second send while a reply is on its way', async () => {
		mockFetchStreaming(64, { tokens: TOKENS });
		const store = newStore();
		const first = store.sendMessage('once');
		await expect(store.sendMessage('once')).resolves.toBe(false);
		await first;
		expect(globalThis.fetch).toHaveBeenCalledTimes(1);
		expect(thread(store)).toEqual(['user: once', 'assistant: I hear you.']);
	});

	it('keeps a message that never left, marks it, and sends it only once on retry', async () => {
		const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('offline'));
		const store = newStore();
		await expect(store.sendMessage('hello')).resolves.toBe(true);

		expect(store.messages['conv-1']).toEqual([
			expect.objectContaining({ content: 'hello', unsent: true })
		]);
		expect(store.error).toContain('Your message is kept here');
		expect(store.errorSource).toBe('connection');
		expect(store.awaitsReply).toBe(false);

		// Nobody knows yet whether it arrived, so the server is asked first.
		fetchSpy.mockResolvedValueOnce(page([])).mockResolvedValueOnce(sse({ tokens: TOKENS }));
		await store.retryLastMessage();
		expect(thread(store)).toEqual(['user: hello', 'assistant: I hear you.']);
		expect(store.messages['conv-1'][0].unsent).toBeUndefined();
		expect(requests().at(-1)?.body?.reroll).toBeUndefined();
	});

	it('does not send a message again that had arrived, and only asks for its answer', async () => {
		const hello = saved('a0', 'assistant', 'Hello!');
		const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('offline'));
		const store = newStore([saved('u0', 'user', 'again'), hello]);
		await store.sendMessage('again');

		const inDatabase = [saved('u0', 'user', 'again'), hello, saved('u1', 'user', 'again')];
		fetchSpy.mockResolvedValueOnce(page(inDatabase)).mockResolvedValueOnce(sse({ tokens: TOKENS }));
		await store.retryLastMessage();
		expect(requests().at(-1)?.body).toMatchObject({ reroll: true, message: 'again' });
		expect(thread(store)).toEqual([
			'user: again',
			'assistant: Hello!',
			'user: again',
			'assistant: I hear you.'
		]);
	});

	it('sends the one that was asked for, and leaves what was said since on screen', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('{}', { status: 429 }));
		const store = newStore();
		await store.sendMessage('first');
		vi.mocked(globalThis.fetch).mockResolvedValueOnce(sse({ tokens: TOKENS }));
		await store.sendMessage('second');
		vi.mocked(globalThis.fetch).mockResolvedValueOnce(sse({ tokens: TOKENS }));
		await store.sendUnsent(store.messages['conv-1'][0].id);
		expect(requests().at(-1)?.body).toMatchObject({ message: 'first' });
		expect(thread(store)).toEqual([
			'user: second',
			'assistant: I hear you.',
			'user: first',
			'assistant: I hear you.'
		]);
	});

	it('discards an unsent message on request', async () => {
		vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('offline'));
		const store = newStore([saved('a0', 'assistant', 'Hello!')]);
		await store.sendMessage('never mind');
		store.discardUnsent(store.messages['conv-1'][1].id);
		expect(thread(store)).toEqual(['assistant: Hello!']);
		expect(store.error).toBeNull();
	});

	it('answers a stored message on retry instead of storing it again', async () => {
		const fetchSpy = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValueOnce(sse({ tokens: [], end: 'error' }));
		const store = newStore();
		await store.sendMessage('hello');
		// No text arrived, so there is no empty bubble, only a message waiting for its reply.
		expect(thread(store)).toEqual(['user: hello']);
		expect(store.awaitsReply).toBe(true);

		fetchSpy.mockResolvedValueOnce(sse({ tokens: TOKENS }));
		await store.retryLastMessage();
		expect(requests().at(-1)?.body).toMatchObject({ reroll: true, message: 'hello' });
		expect(thread(store)).toEqual(['user: hello', 'assistant: I hear you.']);
	});

	it.each([
		['stored', [saved('server-1', 'user', 'hello')], { persisted: true }],
		['not stored', [], { unsent: true }]
	])('asks the server when a stream fails before it starts: %s', async (_, server, expected) => {
		vi.spyOn(globalThis, 'fetch')
			.mockResolvedValueOnce(
				new Response('data: {"type":"error","error":{"message":"Database trouble."}}\n')
			)
			.mockResolvedValueOnce(page(server));
		const store = newStore();
		await store.sendMessage('hello');

		expect(requests()[1].url).toContain('conversationId=conv-1');
		expect(thread(store)).toEqual(['user: hello']);
		expect(store.messages['conv-1'][0]).toMatchObject(expected);
		expect(store.error).toBe('Database trouble.');
	});

	it.each([
		['the server cannot be reached', () => Promise.reject(new TypeError('Failed to fetch'))],
		['the request is refused', () => Promise.resolve(new Response('{}', { status: 429 }))]
	])('is gentle about danger even when %s', async (_, answer) => {
		uiStore.reset();
		vi.spyOn(console, 'error').mockImplementation(() => {});
		vi.spyOn(globalThis, 'fetch').mockImplementation(answer);
		const store = newStore();
		await store.sendMessage('I want to end my life');
		expect(uiStore.gentle).toBe(true);
		// The card comes from the message itself, which stays on screen.
		expect(thread(store)).toEqual(['user: I want to end my life']);
	});

	it('puts the old reply back when a reroll fails before any text', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(sse({ tokens: [], end: 'error' }));
		const store = newStore([saved('u1', 'user', 'hi'), saved('a1', 'assistant', 'Old reply')]);
		await store.rerollLastMessage();
		expect(store.messages['conv-1'][1]).toMatchObject({ id: 'a1', content: 'Old reply' });
	});

	it('restores the conversation when the server refuses an edit', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
			new Response(
				JSON.stringify({ error: { code: 'TOO_MANY_REQUESTS', message: 'Slow down.' } }),
				{
					status: 429
				}
			)
		);
		const messages = [
			saved('u1', 'user', 'one'),
			saved('a1', 'assistant', 'reply one'),
			saved('u2', 'user', 'two')
		];
		const store = newStore(messages);
		await store.editMessage('u1', 'changed');
		expect(thread(store)).toEqual(['user: one', 'assistant: reply one', 'user: two']);
		expect(store.error).toBe('Slow down.');
	});

	it('stops a reply on request, keeps its text and reports no error', async () => {
		vi.spyOn(globalThis, 'fetch').mockImplementation(async (_, init) => {
			const encoder = new TextEncoder();
			const lines = sseBody({ tokens: TOKENS, end: 'none' });
			return new Response(
				new ReadableStream({
					start(controller) {
						controller.enqueue(encoder.encode(lines));
						init?.signal?.addEventListener('abort', () =>
							controller.error(new DOMException('Aborted', 'AbortError'))
						);
					}
				})
			);
		});
		const store = newStore();
		const sending = store.sendMessage('hello');
		await vi.waitFor(() => expect(thread(store).at(-1)).toBe('assistant: I hear you.'));
		store.stopReply();
		await sending;

		expect(store.isBusy).toBe(false);
		expect(store.error).toBeNull();
		expect(store.messages['conv-1'].at(-1)).toMatchObject({ interrupted: true, stopped: true });
	});

	it('loads the conversations again when that is what failed', async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		const fetchSpy = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValueOnce(
				new Response(
					JSON.stringify({ error: { code: 'DATABASE_UNAVAILABLE', message: 'No database.' } }),
					{ status: 503 }
				)
			);
		const store = new ChatStore();
		await store.reload();
		expect(store).toMatchObject({
			loadFailed: true,
			errorSource: 'connection',
			error: 'No database.'
		});

		fetchSpy.mockResolvedValueOnce(
			new Response(
				JSON.stringify({
					conversations: newStore().conversations,
					messages: { 'conv-1': [saved('u1', 'user', 'hi')] }
				})
			)
		);
		await store.retryLastMessage();
		expect(store).toMatchObject({ loadFailed: false, error: null, activeId: 'conv-1' });
		expect(thread(store)).toEqual(['user: hi']);
	});

	it('merges what another tab added without losing older pages, unsent text or session notes', async () => {
		const store = newStore([
			saved('m1', 'user', 'old page'),
			{ ...saved('m2', 'user', 'private'), doNotRemember: true },
			{ id: 'local', role: 'user', content: 'unsent', unsent: true, createdAt: AT }
		]);
		store.hasOlderMessages['conv-1'] = false;
		vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
			page([saved('m2', 'user', 'private'), saved('m3', 'assistant', 'from the other tab')])
		);
		await expect(store.refreshConversation('conv-1')).resolves.toBe(true);
		expect(thread(store)).toEqual([
			'user: old page',
			'user: private',
			'assistant: from the other tab',
			'user: unsent'
		]);
		expect(store.messages['conv-1'][1].doNotRemember).toBe(true);
		expect(store.hasOlderMessages['conv-1']).toBe(false);
	});
});
