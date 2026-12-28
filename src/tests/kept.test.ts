import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: true }));

const storage = new Map<string, string>();
globalThis.localStorage = {
	getItem: (key: string) => storage.get(key) ?? null,
	setItem: (key: string, value: string) => void storage.set(key, value),
	removeItem: (key: string) => void storage.delete(key),
	clear: () => storage.clear(),
	key: () => null,
	length: 0
};

import { arrived, forgetUnsent, keepUnsent, withUnsent } from '../lib/chat/unsent';
import type { ChatMessage } from '../lib/chat/types';
import { forget, keep, KEPT_KEY, recall, recallAll, tidyKept } from '../lib/kept';

const DAY = 24 * 60 * 60 * 1000;
const message = (id: string, content: string, more: Partial<ChatMessage> = {}): ChatMessage => ({
	id,
	role: 'user',
	content,
	createdAt: '2026-10-01T08:00:00.000Z',
	persisted: true,
	...more
});

describe('words that have not been sent', () => {
	beforeEach(() => {
		storage.clear();
		vi.useFakeTimers();
	});
	afterEach(() => vi.useRealTimers());

	it('are kept until they are forgotten, and leave nothing behind then', () => {
		keep('draft/a', 'Half a thought');
		keep('entry/new', { content: 'Rain' });
		expect(recall('draft/a')).toBe('Half a thought');
		forget('draft/a');
		expect(recall('draft/a')).toBeNull();
		expect(recall('entry/new')).toEqual({ content: 'Rain' });
		forget('entry/');
		expect(storage.has(KEPT_KEY)).toBe(false);
	});

	it('are not written down for the next person at this browser', () => {
		keep('draft/a', 'Mine');
		// Somebody else has signed in since this page was opened.
		storage.set('moonday_account', 'somebody-else');
		storage.delete(KEPT_KEY);
		expect(keep('draft/b', 'Said too late')).toBe(false);
		expect(storage.has(KEPT_KEY)).toBe(false);
	});

	it('are dropped after a week, even when nobody asks for them', () => {
		keep('draft/a', 'Old');
		vi.advanceTimersByTime(6 * DAY);
		keep('draft/b', 'Newer');
		vi.advanceTimersByTime(2 * DAY);
		expect(recall('draft/a')).toBeNull();
		tidyKept();
		expect(storage.get(KEPT_KEY)).not.toContain('Old');
		expect(recall('draft/b')).toBe('Newer');
	});

	it('survive storage that is broken, full or switched off', () => {
		storage.set(KEPT_KEY, '{"draft/a":');
		expect(recall('draft/a')).toBeNull();
		storage.set(KEPT_KEY, '[1]');
		expect(recallAll('draft/')).toEqual([]);
		const full = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
			throw new DOMException('Full', 'QuotaExceededError');
		});
		// Whoever promises somebody that their words are kept has to know.
		expect(keep('draft/a', 'x')).toBe(false);
		full.mockRestore();
		expect(keep('draft/a', 'x')).toBe(true);
	});
});

describe('messages that could not be sent', () => {
	beforeEach(() => storage.clear());
	const saved = [message('1', 'Hello'), message('2', 'Hi there', { role: 'assistant' })];

	it('take nothing away from another tab once there is room again', () => {
		keep('draft/a', 'First');
		const full = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
			throw new DOMException('Quota exceeded', 'QuotaExceededError');
		});
		expect(keep('draft/b', 'Written here')).toBe(false);
		forget('draft/a');
		full.mockRestore();

		// What another tab has done in the meantime.
		const at = Date.now();
		storage.set(
			KEPT_KEY,
			JSON.stringify({ 'draft/a': { value: 'First', at }, 'draft/c': { value: 'There', at } })
		);
		expect(keep('draft/d', 'And now')).toBe(true);
		expect(recall('draft/a')).toBeNull();
		expect(['b', 'c', 'd'].map((name) => recall(`draft/${name}`))).toEqual([
			'Written here',
			'There',
			'And now'
		]);
	});

	it('are back in their conversation, in order, after what the server has', () => {
		keepUnsent('a', message('x', 'First', { doNotRemember: true }), '2');
		keepUnsent('a', message('y', 'Second'), '2');
		keepUnsent('b', message('z', 'Elsewhere'), null);
		const messages = withUnsent('a', saved);
		expect(messages.map(({ id }) => id)).toEqual(['1', '2', 'x', 'y']);
		expect(messages[2]).toMatchObject({ unsent: true, doNotRemember: true });
		expect(messages[2].persisted).toBeUndefined();
		// Twice does not double them.
		expect(withUnsent('a', messages)).toHaveLength(4);
		forgetUnsent('a', 'x');
		expect(withUnsent('a', saved).map(({ id }) => id)).toEqual(['1', '2', 'y']);
		forgetUnsent('a');
		expect(withUnsent('a', saved)).toEqual(saved);
		expect(withUnsent('b', [])).toHaveLength(1);
		// A picture is not kept, and whoever sends the words again is told so, also the second time.
		const shared = { sharedContext: [{ kind: 'image' as const, label: 'cat.png' }] };
		keepUnsent('c', message('p', 'What is this?', shared), null);
		const [without] = withUnsent('c', []);
		expect(without).toMatchObject({ hasLostContext: true });
		keepUnsent('c', without, null);
		expect(withUnsent('c', [])[0]).toMatchObject({ hasLostContext: true });
		expect(withUnsent('b', [])[0]).not.toHaveProperty('hasLostContext');
		// The server had refused it, so the same words it has now were another message.
		keepUnsent('a', message('w', 'Same'), '2');
		expect(withUnsent('a', [...saved, message('3', 'Same')])).toHaveLength(4);
	});

	it('are gone when it turns out that they did arrive', () => {
		keepUnsent('a', message('x', 'On my way', { mayHaveArrived: true }), '2');
		const now = [...saved, message('3', 'On my way')];
		expect(withUnsent('a', now)).toEqual(now);
		expect(recallAll('unsent/')).toEqual([]);
	});

	it('are not mistaken for the same words said before', () => {
		expect(arrived(saved, 'Hello', '2')).toBeUndefined();
		expect(arrived([...saved, message('3', 'Hello')], 'Hello', '2')?.id).toBe('3');
		// The message it came after is on an older page.
		expect(arrived(saved, 'Hello', 'gone')?.id).toBe('1');
		expect(arrived(saved, 'Hi there', null)).toBeUndefined();
	});
});
