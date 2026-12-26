import { beforeEach, describe, expect, it, vi } from 'vitest';

const storage = vi.hoisted(() => {
	const kept = new Map<string, string>();
	const localStorage = {
		getItem: (key: string) => kept.get(key) ?? null,
		setItem: (key: string, value: string) => void kept.set(key, value),
		removeItem: (key: string) => void kept.delete(key),
		clear: () => kept.clear(),
		key: (index: number) => [...kept.keys()][index] ?? null,
		get length() {
			return kept.size;
		}
	};
	Object.assign(globalThis, { localStorage });
	return kept;
});
vi.mock('$app/environment', () => ({ browser: true }));

import { forgetPerson } from '../lib/auth/session';

const KEY = 'moonday_settings';
const after = (settings: object) => {
	storage.set(KEY, JSON.stringify(settings));
	storage.set('moonday_kept', '{"draft/next":{}}');
	forgetPerson();
	return JSON.parse(storage.get(KEY) ?? '{}') as Record<string, unknown>;
};

/** What a browser remembers once somebody has signed out of it. */
describe('signing out', () => {
	beforeEach(() => storage.clear());

	it('forgets the person and what they wrote, and keeps what belongs to the device', () => {
		expect(
			after({ theme: 'light', localEmergencyNumber: '112', chosenProvider: 'claude' })
		).toEqual({ theme: 'light' });
		expect(storage.has('moonday_kept')).toBe(false);
	});

	it('does not take back that the words stay on this machine', () => {
		expect(after({ chosenProvider: 'ollama' })).toEqual({ chosenProvider: 'ollama' });
		expect(after({ provider: 'ollama' })).toEqual({ provider: 'ollama' });
		expect(after({ provider: 'groq' })).toEqual({});
	});
});
