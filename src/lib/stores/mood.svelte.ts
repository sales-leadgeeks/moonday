import { SvelteDate } from 'svelte/reactivity';
import { emotionHex, isEmotionLabel } from '$lib/emotion/palette';
import { ApiRequestError, apiJson, apiRequest, describeError } from '$lib/api/client';
import { uiStore } from './ui.svelte';

export interface MoodLog {
	id: string;
	moodLabel: string;
	moodScore: number; // -5 to 5
	energyLevel: number | null; // 1 to 5
	stressLevel: number | null; // 1 to 5
	note: string | null;
	createdAt: string;
}

export type MoodIconName =
	| 'happy'
	| 'motivated'
	| 'hopeful'
	| 'calm'
	| 'neutral'
	| 'tired'
	| 'confused'
	| 'anxious'
	| 'sad'
	| 'lonely'
	| 'angry'
	| 'overwhelmed';

export const MOODS: {
	label: MoodIconName;
	icon: MoodIconName;
	score: number;
	/** Palette colour for this emotion (see `$lib/emotion/palette`). */
	hex: string;
}[] = [
	{
		label: 'happy',
		icon: 'happy',
		score: 4,
		hex: emotionHex('happy')
	},
	{
		label: 'motivated',
		icon: 'motivated',
		score: 5,
		hex: emotionHex('motivated')
	},
	{
		label: 'hopeful',
		icon: 'hopeful',
		score: 3,
		hex: emotionHex('hopeful')
	},
	{
		label: 'calm',
		icon: 'calm',
		score: 2,
		hex: emotionHex('calm')
	},
	{
		label: 'neutral',
		icon: 'neutral',
		score: 0,
		hex: emotionHex('neutral')
	},
	{
		label: 'tired',
		icon: 'tired',
		score: -1,
		hex: emotionHex('tired')
	},
	{
		label: 'confused',
		icon: 'confused',
		score: -2,
		hex: emotionHex('confused')
	},
	{
		label: 'anxious',
		icon: 'anxious',
		score: -3,
		hex: emotionHex('anxious')
	},
	{
		label: 'sad',
		icon: 'sad',
		score: -4,
		hex: emotionHex('sad')
	},
	{
		label: 'lonely',
		icon: 'lonely',
		score: -3,
		hex: emotionHex('lonely')
	},
	{
		label: 'angry',
		icon: 'angry',
		score: -4,
		hex: emotionHex('angry')
	},
	{
		label: 'overwhelmed',
		icon: 'overwhelmed',
		score: -5,
		hex: emotionHex('overwhelmed')
	}
];

/** Where earlier releases kept check-ins, notes included, in plaintext in the browser. */
const LEGACY_CACHE_KEY = 'moonday_mood_logs';

/** Check-ins as the server has them. Nothing is cached in the browser. */
export class MoodStore {
	logs = $state<MoodLog[]>([]);
	/** False until the first load has finished, whether or not it worked. */
	ready = $state(false);
	private loading: Promise<boolean> | null = null;

	checkedInToday = $derived.by(() => {
		if (this.logs.length === 0) return false;
		const todayStr = new SvelteDate().toDateString();
		return this.logs.some((log) => new SvelteDate(log.createdAt).toDateString() === todayStr);
	});

	currentCheckIn = $state<{
		moodLabel: string;
		moodScore: number;
		energyLevel: number;
		stressLevel: number;
		note: string;
	}>({
		moodLabel: 'calm',
		moodScore: 2,
		energyLevel: 3,
		stressLevel: 3,
		note: ''
	});

	/** Loads the check-ins. Calls made while a load is running share it. */
	load(): Promise<boolean> {
		this.loading ??= this.fetchLogs().finally(() => {
			this.loading = null;
			this.ready = true;
		});
		return this.loading;
	}

	private async fetchLogs(): Promise<boolean> {
		try {
			const saved = await apiJson<MoodLog[]>('/api/mood');
			this.logs = [...saved, ...(await this.moveLegacyCache(saved))].sort((a, b) =>
				b.createdAt.localeCompare(a.createdAt)
			);
			return true;
		} catch (error) {
			console.warn('Unable to load check-ins.', error);
			return false;
		}
	}

	/**
	 * Earlier releases kept a check-in only in the browser when the server could not take it. Those are
	 * sent now, and the readable copy is removed once nothing in it would be lost.
	 */
	private async moveLegacyCache(saved: MoodLog[]): Promise<MoodLog[]> {
		const raw = localStorage.getItem(LEGACY_CACHE_KEY);
		if (raw === null) return [];
		let cached: MoodLog[] = [];
		try {
			const parsed = JSON.parse(raw) as unknown;
			if (Array.isArray(parsed)) cached = parsed as MoodLog[];
		} catch {
			// Unreadable: there is nothing to keep.
		}
		const moved: MoodLog[] = [];
		for (const log of cached.filter((entry) => !saved.some(({ id }) => id === entry.id))) {
			try {
				moved.push(await apiJson<MoodLog>('/api/mood', { method: 'POST', body: log }));
			} catch (error) {
				// Refused entries can never be stored; anything else is tried again on the next load.
				if (!(error instanceof ApiRequestError && error.status === 400)) return moved;
			}
		}
		localStorage.removeItem(LEGACY_CACHE_KEY);
		return moved;
	}

	selectMood(label: string) {
		const mood = MOODS.find((m) => m.label === label);
		if (mood) {
			this.currentCheckIn.moodLabel = label;
			this.currentCheckIn.moodScore = mood.score;
		}
	}

	/** Saves the current check-in. Resolves `false`, with everything still filled in, if that fails. */
	async submitCheckIn(): Promise<boolean> {
		const log: MoodLog = {
			id: crypto.randomUUID(),
			...$state.snapshot(this.currentCheckIn),
			createdAt: new SvelteDate().toISOString()
		};

		// The moon reflects a deliberate check-in right away, bypassing the affect hold.
		if (isEmotionLabel(log.moodLabel)) {
			uiStore.setAffect(
				{ label: log.moodLabel, confidence: 1, moodScore: log.moodScore },
				{ force: true }
			);
		}

		try {
			await apiRequest('/api/mood', { method: 'POST', body: log });
		} catch (error) {
			uiStore.setNotice(
				`Check-in not saved. ${describeError(error, 'MOONDAY could not reach the server.')}`,
				'error'
			);
			return false;
		}
		this.logs = [log, ...this.logs];
		this.currentCheckIn.note = '';
		return true;
	}
}

export const moodStore = new MoodStore();
