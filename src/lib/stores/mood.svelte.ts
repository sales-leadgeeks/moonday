import { deviceStorage } from '$lib/device-storage';
import { t } from '$lib/i18n';
import { SvelteDate } from 'svelte/reactivity';
import { MOOD_SCORES } from '$lib/emotion/moods';
import { emotionHex, isEmotionLabel, type EmotionLabel } from '$lib/emotion/palette';
import { ApiRequestError, apiJson, describeError } from '$lib/api/client';
import { dayIn, localTimeZone } from '$lib/time/day';
import { today } from '$lib/time/today.svelte';
import { askBeforeClosing } from '$lib/auth/leaving';
import { uiStore } from './ui.svelte';

export interface MoodLog {
	id: string;
	moodLabel: string;
	moodScore: number; // -5 to 5
	energyLevel: number | null; // 1 to 5
	stressLevel: number | null; // 1 to 5
	note: string | null;
	createdAt: string;
	/** What the server says about the note of the last day, sooner than the rules are here. */
	isAboutDanger?: true;
}

/** Every feeling has an icon of its own name. */
export type MoodIconName = EmotionLabel;

export const MOODS = (Object.keys(MOOD_SCORES) as EmotionLabel[]).map((label) => ({
	label,
	icon: label,
	score: MOOD_SCORES[label],
	/** Palette colour for this emotion (see `$lib/emotion/palette`). */
	hex: emotionHex(label)
}));

/** Where earlier releases kept check-ins, notes included, in plaintext in the browser. */
const LEGACY_CACHE_KEY = 'moonday_mood_logs';

const NOT_GIVEN = { energyLevel: null, stressLevel: null, note: '' };

const isOn = (day: string, moment: string) => dayIn(localTimeZone(), new Date(moment)) === day;

/** Check-ins as the server has them. Nothing is cached in the browser. */
/** Trying again within this time is about the same check-in, also with a word more. */
const SAME_MOMENT_MS = 15 * 60_000;

export class MoodStore {
	constructor() {
		askBeforeClosing(() => this.currentCheckIn.note.trim() !== '');
	}

	logs = $state<MoodLog[]>([]);
	/** False until the first load has finished, whether or not it worked. */
	ready = $state(false);
	private loading: Promise<boolean> | null = null;

	/** The latest one of today. */
	todayLog = $derived(this.logs.find(({ createdAt }) => isOn(today.day, createdAt)) ?? null);
	checkedInToday = $derived(this.todayLog !== null);

	/** Energy, stress and the note are only what somebody gave; `null` is not a value in the middle. */
	currentCheckIn = $state<
		Pick<MoodLog, 'moodLabel' | 'moodScore' | 'energyLevel' | 'stressLevel'> & { note: string }
	>({
		moodLabel: 'calm',
		moodScore: 2,
		...NOT_GIVEN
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
			console.warn(t.errors.checkInsNotLoaded, error);
			return false;
		}
	}

	/**
	 * Earlier releases kept a check-in only in the browser when the server could not take it. Those are
	 * sent now, and the readable copy is removed once nothing in it would be lost.
	 */
	private async moveLegacyCache(saved: MoodLog[]): Promise<MoodLog[]> {
		const raw = deviceStorage.get(LEGACY_CACHE_KEY);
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
		deviceStorage.remove(LEGACY_CACHE_KEY);
		return moved;
	}

	selectMood(label: string) {
		const mood = MOODS.find((m) => m.label === label);
		if (mood) {
			this.currentCheckIn.moodLabel = label;
			this.currentCheckIn.moodScore = mood.score;
		}
	}

	/** Stays the same until it is saved, so that trying again after a lost answer makes one check-in, not two. */
	private nextId: string = crypto.randomUUID();
	/** When it was last sent. Hours later, somebody tells of another moment, and the first may have arrived after all. */
	private lastTried = 0;

	/** Saves the current check-in. Resolves `false`, with everything still filled in, if that fails. */
	async submitCheckIn(): Promise<boolean> {
		if (this.lastTried && Date.now() - this.lastTried > SAME_MOMENT_MS) {
			this.nextId = crypto.randomUUID();
		}
		this.lastTried = Date.now();
		const log: MoodLog = {
			id: this.nextId,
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
			const saved = await apiJson<MoodLog>('/api/mood', { method: 'POST', body: log });
			if (saved?.isAboutDanger) log.isAboutDanger = true;
		} catch (error) {
			uiStore.setNotice(t.errors.checkInNotSaved(describeError(error, t.errors.noServer)), 'error');
			return false;
		}
		this.nextId = crypto.randomUUID();
		this.lastTried = 0;
		this.logs = [log, ...this.logs];
		// Whoever went on writing while it was saved keeps what they wrote.
		if (this.currentCheckIn.note === log.note) Object.assign(this.currentCheckIn, NOT_GIVEN);
		return true;
	}
}

export const moodStore = new MoodStore();
