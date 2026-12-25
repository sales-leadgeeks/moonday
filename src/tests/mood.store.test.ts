import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MOODS, MoodStore } from '$lib/stores/mood.svelte';
import { uiStore } from '$lib/stores/ui.svelte';
import { emotionHex } from '$lib/emotion/palette';

describe('MoodStore check-in drives the moon', () => {
	beforeEach(() => {
		uiStore.reset();
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
	});

	afterEach(() => {
		vi.restoreAllMocks();
		uiStore.reset();
	});

	it('gives every mood its palette hex', () => {
		for (const mood of MOODS) expect(mood.hex).toBe(emotionHex(mood.label));
	});

	it('forces the checked-in emotion onto the moon, bypassing the hold', async () => {
		uiStore.setAffect({ label: 'anxious', confidence: 0.8, moodScore: -2 });
		const store = new MoodStore();
		store.selectMood('happy');

		await store.submitCheckIn();

		expect(uiStore.affect.label).toBe('happy');
		expect(uiStore.affect.confidence).toBe(1);
		expect(uiStore.affect.moodScore).toBe(4);
	});

	it('stores energy and stress only when they were given, and forgets them after saving', async () => {
		vi.mocked(fetch).mockImplementation(async () => new Response('{}'));
		const store = new MoodStore();
		const sent = () => {
			const [, init] = vi.mocked(fetch).mock.lastCall!;
			const { energyLevel, stressLevel, note } = JSON.parse(String(init!.body));
			return { energyLevel, stressLevel, note };
		};
		store.selectMood('happy');
		await store.submitCheckIn();
		expect(sent()).toEqual({ energyLevel: null, stressLevel: null, note: '' });

		Object.assign(store.currentCheckIn, { energyLevel: 1, stressLevel: 5, note: 'A long day' });
		await store.submitCheckIn();
		expect(sent()).toEqual({ energyLevel: 1, stressLevel: 5, note: 'A long day' });

		await store.submitCheckIn();
		expect(sent()).toEqual({ energyLevel: null, stressLevel: null, note: '' });
	});

	it('repeats the same check-in under its ID, and gives another one an ID of its own', async () => {
		const store = new MoodStore();
		const id = () => JSON.parse(String(vi.mocked(fetch).mock.lastCall![1]!.body)).id;
		store.selectMood('happy');
		store.currentCheckIn.note = 'A long walk';
		vi.mocked(fetch).mockRejectedValue(new TypeError('network'));
		expect(await store.submitCheckIn()).toBe(false);
		const first = id();
		expect(await store.submitCheckIn()).toBe(false);
		expect(id()).toBe(first);
		// Hours later, with something else to tell. The first may have arrived after all.
		const later = Date.now() + 3 * 60 * 60_000;
		vi.spyOn(Date, 'now').mockReturnValue(later);
		store.selectMood('sad');
		vi.mocked(fetch).mockImplementation(async () => new Response('{}'));
		expect(await store.submitCheckIn()).toBe(true);
		expect(id()).not.toBe(first);
	});

	it('ignores labels outside the emotion palette', async () => {
		const store = new MoodStore();
		store.currentCheckIn.moodLabel = 'ecstatic';

		await store.submitCheckIn();

		expect(uiStore.affect.label).toBe('neutral');
		expect(store.logs).toHaveLength(1);
	});
});

describe('MoodStore persistence', () => {
	const cached = {
		id: '00000000-0000-4000-8000-000000000001',
		moodLabel: 'calm',
		moodScore: 2,
		energyLevel: 3,
		stressLevel: 2,
		note: 'Only ever in this browser',
		createdAt: '2026-01-01T08:00:00.000Z'
	};
	const storage = new Map<string, string>();

	beforeEach(() => {
		uiStore.reset();
		storage.clear();
		vi.stubGlobal('localStorage', {
			getItem: (key: string) => storage.get(key) ?? null,
			setItem: (key: string, value: string) => void storage.set(key, value),
			removeItem: (key: string) => void storage.delete(key)
		});
		vi.spyOn(console, 'warn').mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		uiStore.reset();
	});

	it('keeps the form and says so when a check-in cannot be saved', async () => {
		vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
		const store = new MoodStore();
		store.selectMood('calm');
		store.currentCheckIn.note = 'A long note';

		await expect(store.submitCheckIn()).resolves.toBe(false);
		expect(store.logs).toEqual([]);
		expect(store.currentCheckIn.note).toBe('A long note');
		expect(uiStore.notice).toMatchObject({ tone: 'error' });
	});

	it('makes one check-in of several tries, and leaves alone what is written meanwhile', async () => {
		const answers = [Promise.reject(new TypeError('offline')), Promise.resolve(new Response('{}'))];
		const store = new MoodStore();
		const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
			store.currentCheckIn.note += ' and more';
			return answers.shift()!;
		});
		store.selectMood('calm');
		store.currentCheckIn.note = 'A walk';
		await expect(store.submitCheckIn()).resolves.toBe(false);
		await expect(store.submitCheckIn()).resolves.toBe(true);
		const sent = fetchSpy.mock.calls
			.filter(([path]) => path === '/api/mood')
			.map(([, init]) => JSON.parse(String(init?.body)));
		expect(sent.map(({ note }) => note)).toEqual(['A walk', 'A walk and more']);
		expect(sent[1].id).toBe(sent[0].id);
		expect(store.currentCheckIn.note).toBe('A walk and more and more');
	});

	it('leaves nothing readable in the browser', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 201 }));
		const store = new MoodStore();
		store.currentCheckIn.note = 'Private';
		await store.submitCheckIn();
		expect(storage.size).toBe(0);
	});

	it('sends check-ins that an earlier release kept only in the browser, then removes the copy', async () => {
		storage.set('moonday_mood_logs', JSON.stringify([cached]));
		const fetchSpy = vi
			.spyOn(globalThis, 'fetch')
			.mockResolvedValueOnce(new Response('[]'))
			.mockResolvedValueOnce(new Response(JSON.stringify(cached), { status: 201 }));
		const store = new MoodStore();
		await expect(store.load()).resolves.toBe(true);

		expect(fetchSpy).toHaveBeenLastCalledWith(
			'/api/mood',
			expect.objectContaining({ method: 'POST', body: JSON.stringify(cached) })
		);
		expect(store.logs).toEqual([cached]);
		expect(storage.has('moonday_mood_logs')).toBe(false);
	});

	it('keeps the copy while the server cannot take it', async () => {
		storage.set('moonday_mood_logs', JSON.stringify([cached]));
		vi.spyOn(globalThis, 'fetch')
			.mockResolvedValueOnce(new Response('[]'))
			.mockRejectedValueOnce(new TypeError('offline'));
		const store = new MoodStore();
		await store.load();
		expect(storage.has('moonday_mood_logs')).toBe(true);
		expect(store.ready).toBe(true);
	});
});
