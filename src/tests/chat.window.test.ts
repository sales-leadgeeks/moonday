import { afterEach, describe, expect, it, vi } from 'vitest';
import { MOST_ON_SCREEN } from '../lib/chat/conversation-store.svelte';
import type { ChatMessage, ServerMessage } from '../lib/chat/types';
import { ChatStore } from '../lib/stores/chat.svelte';
// The store loads it when it is first needed, which could be after the last test here.
import '$lib/safety/crisis';

/** A conversation of 1,000 messages on a server that answers like the real one. */
const TOTAL = 1_000;
const PAGE = 40;
const at = (index: number): ServerMessage => ({
	id: `m${index}`,
	role: index % 2 ? 'assistant' : 'user',
	content: `Message ${index}`,
	createdAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString()
});
const slice = (from: number, to: number) =>
	Array.from({ length: Math.max(0, to - from) }, (_, index) => at(from + index));
const numberOf = (id: string | null) => Number(id?.slice(1));

function serve(url: string) {
	const query = new URL(url, 'http://localhost').searchParams;
	const beforeId = query.get('beforeId');
	const afterId = query.get('afterId');
	const fromId = query.get('fromId');
	if (beforeId) {
		const end = numberOf(beforeId);
		return { messages: slice(Math.max(0, end - PAGE), end), hasMore: end > PAGE };
	}
	if (afterId || fromId) {
		const start = afterId ? numberOf(afterId) + 1 : Math.max(0, numberOf(fromId) - 10);
		const end = Math.min(TOTAL, start + PAGE);
		return { messages: slice(start, end), hasMore: start > 0, hasNewer: end < TOTAL };
	}
	return { messages: slice(TOTAL - PAGE, TOTAL), hasMore: true, hasNewer: false };
}

function openStore() {
	const requests: string[] = [];
	vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
		requests.push(String(input));
		return new Response(JSON.stringify(serve(String(input))), { status: 200 });
	});
	const store = new ChatStore();
	store.conversations = ['a', 'b'].map((id) => ({
		id,
		title: id,
		activeCharacterId: 'friendly',
		createdAt: '',
		updatedAt: ''
	}));
	return { store, requests };
}
const range = (messages: ChatMessage[]) =>
	[messages[0].id, messages.at(-1)!.id, messages.length] as const;

describe('a conversation with a thousand messages', () => {
	afterEach(() => vi.restoreAllMocks());

	it('is loaded when it is opened, once, and not before', async () => {
		const { store, requests } = openStore();
		store.selectConversation('a');
		expect(store.isOpening).toBe(true);
		await vi.waitFor(() => expect(store.isOpening).toBe(false));
		expect(range(store.activeMessages)).toEqual(['m960', 'm999', 40]);
		store.selectConversation('b');
		await vi.waitFor(() => expect(store.messages.b).toBeDefined());
		store.selectConversation('a');
		expect(requests).toHaveLength(2);
	});

	it('never has more than so many on screen, whichever way one reads', async () => {
		const { store } = openStore();
		store.activeId = 'a';
		await store.loadOpen();
		for (let page = 0; page < 8; page++) await store.loadOlderMessages('a');
		expect(range(store.activeMessages)).toEqual(['m640', 'm839', MOST_ON_SCREEN]);
		expect(store.hasNewerMessages.a).toBe(true);
		// The list of conversations still shows how it ends.
		expect(store.conversations[0].preview).toBe('Message 999');
		// Nothing to answer again here: the last message is somewhere else.
		expect(store.awaitsReply).toBe(false);

		for (let page = 0; page < 3; page++) await store.loadNewerMessages('a');
		expect(range(store.activeMessages)).toEqual(['m760', 'm959', MOST_ON_SCREEN]);
		await store.loadNewerMessages('a');
		expect(range(store.activeMessages)).toEqual(['m800', 'm999', MOST_ON_SCREEN]);
		expect(store.hasNewerMessages.a).toBe(false);
		expect(store.hasOlderMessages.a).toBe(true);
		const ids = store.activeMessages.map(({ id }) => numberOf(id));
		expect(ids.every((id, index) => index === 0 || id === ids[index - 1] + 1)).toBe(true);
	});

	it('opens at a message far back, and goes back to the end before anything is sent', async () => {
		const { store, requests } = openStore();
		expect(await store.openAtMessage('a', 'm100')).toBe(true);
		expect(range(store.activeMessages)).toEqual(['m90', 'm129', 40]);
		expect(store.hasNewerMessages.a).toBe(true);

		await store.sendMessage('And today?');
		const sent = requests.findIndex((url) => url.endsWith('/api/chat'));
		expect(requests[sent - 1]).toBe('/api/conversations?conversationId=a');
		const texts = store.activeMessages.map(({ content }) => content);
		expect(texts.slice(-2)[0]).toBe('Message 999');
		expect(texts).toContain('And today?');
	});

	it('stays at a message that was looked up, when the newest ones arrive after it', async () => {
		for (const late of ['the conversation', 'an update']) {
			const { store } = openStore();
			const answer = vi.mocked(globalThis.fetch).getMockImplementation()!;
			let arrive = () => {};
			const isLate = new Promise<void>((resolve) => (arrive = resolve));
			vi.mocked(globalThis.fetch).mockImplementation(async (input, init) => {
				if (!String(input).includes('fromId')) await isLate;
				return answer(input, init);
			});
			const newest = late === 'an update' ? store.refreshConversation('a') : store.loadOpen();
			expect(await store.openAtMessage('a', 'm100'), late).toBe(true);
			arrive();
			await newest;
			await new Promise((resolve) => setTimeout(resolve, 0));
			expect(range(store.activeMessages), late).toEqual(['m90', 'm129', 40]);
			expect(store.hasNewerMessages.a, late).toBe(true);
		}
	});

	it('says that a message is gone only when the server said so', async () => {
		const { store } = openStore();
		store.selectConversation('a');
		await vi.waitFor(() => expect(store.isOpening).toBe(false));
		const refuse = (status: number) =>
			vi
				.mocked(globalThis.fetch)
				.mockResolvedValueOnce(
					Response.json({ error: { code: 'ANY', message: 'No.' } }, { status })
				);
		refuse(404);
		expect(await store.openAtMessage('a', 'm100')).toBe(false);
		refuse(503);
		expect(await store.openAtMessage('a', 'm100')).toBe(null);
		// The thread is not exchanged under a reply that is being written into it.
		vi.mocked(globalThis.fetch).mockReturnValueOnce(new Promise<Response>(() => {}));
		void store.sendMessage('Now?');
		await vi.waitFor(() => expect(store.isBusy).toBe(true));
		expect(await store.openAtMessage('a', 'm100')).toBe(null);
		expect(store.activeMessages.at(-1)?.content).toBe('Now?');
	});

	it('is not pulled away from a reader by another tab', async () => {
		const { store } = openStore();
		await store.openAtMessage('a', 'm100');
		expect(await store.refreshConversation('a')).toBe(false);
		expect(range(store.activeMessages)).toEqual(['m90', 'm129', 40]);
	});

	it('says so when it cannot be loaded, and tries again', async () => {
		const { store } = openStore();
		vi.mocked(globalThis.fetch).mockRejectedValueOnce(new TypeError('offline'));
		store.activeId = 'a';
		await store.loadOpen();
		expect(store).toMatchObject({ errorSource: 'connection' });
		expect(store.error).toBeTruthy();
		await expect(store.sendMessage('')).resolves.toBe(false);
		await store.retryLastMessage();
		expect(store.error).toBeNull();
		expect(store.activeMessages).toHaveLength(40);
	});
});
