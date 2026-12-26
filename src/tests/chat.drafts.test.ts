import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** As much of a browser as the stores ask for when they begin. */
const storage = vi.hoisted(() => {
	const kept = new Map<string, string>();
	const page = Object.assign(new EventTarget(), {
		documentElement: { dataset: {}, classList: { toggle: () => {} }, style: {} },
		querySelector: () => null
	});
	const localStorage = {
		getItem: (key: string) => kept.get(key) ?? null,
		setItem: (key: string, value: string) => void kept.set(key, value),
		removeItem: (key: string) => void kept.delete(key)
	};
	Object.assign(globalThis, { window: new EventTarget(), document: page, localStorage });
	return kept;
});
vi.mock('$app/environment', () => ({ browser: true }));

import { composerDraft, keep, recall } from '../lib/kept';
import { ChatStore } from '../lib/stores/chat.svelte';

describe('words begun in a conversation that was deleted on another device', () => {
	beforeEach(() => storage.clear());
	afterEach(() => vi.unstubAllGlobals());

	it('go to whoever writes next, and those of other conversations stay where they are', async () => {
		keep(composerDraft('here'), 'Still in its place');
		keep(composerDraft('gone'), 'Half a thought');
		keep(composerDraft(null), 'Of no conversation yet');
		const at = '2026-10-01T08:00:00.000Z';
		const here = { id: 'here', title: null, activeCharacterId: 'friendly' };
		vi.stubGlobal(
			'fetch',
			vi.fn(async (url: string) =>
				String(url).startsWith('/api/conversations?')
					? Response.json({ messages: [], hasMore: false })
					: Response.json({
							conversations: [{ ...here, createdAt: at, updatedAt: at }],
							messages: { here: [] }
						})
			)
		);
		const store = new ChatStore();
		await store.reload();
		expect(store.composerDraft).toBe('Half a thought');
		expect(recall(composerDraft('gone'))).toBeNull();
		expect(recall(composerDraft('here'))).toBe('Still in its place');
		// Until the message field has them.
		expect(recall(composerDraft(null))).toBe('Of no conversation yet\n\nHalf a thought');
	});
});
