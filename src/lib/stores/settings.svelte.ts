import { forgetLanguage } from '$lib/i18n/choose';
import { browser } from '$app/environment';
import { deviceStorage } from '$lib/device-storage';
import { apiJson, apiSend } from '$lib/api/client';
import { isStillTheSamePerson } from '$lib/auth/person';
import { LOCAL_PROVIDER, type ProviderName } from '$lib/config/provider-defaults';
import { currentLocale, type Locale } from '$lib/i18n';
import type { AiOffer } from '$lib/types/ai';
import { deleteStoredData } from '$lib/settings/privacy';
import { reloadOtherTabs } from '$lib/tabs';
import {
	DEFAULT_SETTINGS,
	SETTINGS_STORAGE_KEY,
	parseSettings,
	sanitizeEmergencyNumber,
	serializeSettings,
	type PersistedSettings,
	type ThemePreference
} from '$lib/settings/persistence';
import {
	SETTINGS_DIRTY_STORAGE_KEY,
	SETTINGS_PENDING_SYNC_STORAGE_KEY,
	mergePreferences,
	sanitizePreferences,
	parseDirtyKeys,
	parsePendingSync,
	pickSyncedPreferences,
	seedDirtyKeys,
	type SyncedPreferenceKey,
	type UserPreferences
} from '$lib/settings/preferences';

const SETTINGS_ENDPOINT = '/api/settings';
/** A hung initial GET must not keep `ready` (and so the welcome tour) false. */
const INITIAL_SYNC_TIMEOUT_MS = 5000;
const PATCH_DEBOUNCE_MS = 300;

export type PreferencesSyncState = 'local' | 'synced' | 'error';

function writeStorage(key: string, value: unknown) {
	if (isStillTheSamePerson()) deviceStorage.set(key, JSON.stringify(value));
}

export class SettingsStore {
	/** What this installation offers; the layout of the signed-in pages fills it in. */
	offer = $state.raw<AiOffer>({
		localOnly: false,
		usual: null,
		deeper: null,
		providers: [],
		dictation: false
	});
	chosenProvider = $state<ProviderName | null>(null);
	/** What is open in the chat; the conversation store fills it in. */
	openConversation = $state.raw<{ id: string; isKeptLocal: boolean } | null>(null);
	/**
	 * The user's choice in this browser, as long as it can be had here. Otherwise the server decides, except for the local
	 * model: then no answer is better than one from a service the user did not want.
	 */
	choice = $derived(
		this.chosenProvider === LOCAL_PROVIDER
			? LOCAL_PROVIDER
			: this.offer.providers.find(({ name }) => name === this.chosenProvider)?.name
	);
	/** The conversation in which somebody was chosen, if it was in one. */
	private chosenIn = $state<string | null>(null);
	/**
	 * Whom a message in a conversation is meant for, by name, and whether that was chosen in it. One that was meant for the local model on
	 * another device stays with it, also where an online service was chosen long ago for something else: only a choice that is made in it
	 * counts. The server is told both, because the conversation may be gone by the time the message arrives (`chosenFor`).
	 */
	whoAnswersIn(conversation: { id: string; isKeptLocal?: boolean } | null | undefined): {
		provider: ProviderName | undefined;
		isChosenHere: boolean;
	} {
		const isChosenHere =
			this.choice !== undefined && this.chosenIn !== null && this.chosenIn === conversation?.id;
		return {
			provider: conversation?.isKeptLocal && !isChosenHere ? LOCAL_PROVIDER : this.choice,
			isChosenHere
		};
	}
	private here = $derived(this.whoAnswersIn(this.openConversation));
	isChosenHere = $derived(this.here.isChosenHere);
	meantFor = $derived(this.here.provider);
	private asked = $derived(this.meantFor ?? this.offer.usual);
	/** The words are to stay with the local model, and it is no longer set up. */
	isLocalModelGone = $derived(this.asked === LOCAL_PROVIDER && !this.find(LOCAL_PROVIDER));
	/** Who will answer the next message, if all goes well. */
	answering = $derived(this.find(this.asked));
	/** Who answers in a new conversation. */
	usually = $derived(this.find(this.choice ?? this.offer.usual));
	/** The same for a new conversation. */
	isLocalChoiceGone = $derived(
		(this.choice ?? this.offer.usual) === LOCAL_PROVIDER && !this.usually
	);
	/** Nothing the user or MOONDAY says may be sent to an online service. */
	staysHere = $derived(
		this.offer.localOnly || this.isLocalModelGone || this.answering?.name === LOCAL_PROVIDER
	);
	/** A recording is turned into text by an online service, so it follows the same choice. */
	canDictate = $derived(this.offer.dictation && !this.staysHere);
	responseLanguage = $state<'auto' | 'en' | 'id'>('auto');
	/** For the words that matter most: the language the user wants to be answered in, if they chose one. */
	supportLanguage = $derived<Locale>(
		this.responseLanguage === 'auto' ? currentLocale() : this.responseLanguage
	);
	voiceInputEnabled = $state<boolean>(true);
	voiceOutputEnabled = $state<boolean>(false);
	voiceRate = $state<number>(1.15);
	voiceName = $state<string>('');
	memoryExtractionEnabled = $state<boolean>(true);
	proactiveCheckInsEnabled = $state<boolean>(true);
	proactiveCheckInFrequency = $state<'daily' | 'weekdays'>('daily');
	proactiveCheckInTime = $state<'morning' | 'afternoon' | 'evening'>('morning');
	localEmergencyNumber = $state<string>('');
	theme = $state<ThemePreference>('dark');
	checkInRemindersEnabled = $state<boolean>(false);
	onboardingCompleted = $state<boolean>(false);
	/**
	 * True once the initial `/api/settings` sync has resolved or failed (including the
	 * 5 s timeout), so UI gated on synced settings (the welcome tour) never flashes on
	 * the server render, before the parse, or before another device's values arrive.
	 */
	ready = $state<boolean>(false);
	/** 'local' until the first sync settles; 'error' after a failed GET or PATCH. */
	preferencesSyncState = $state<PreferencesSyncState>('local');
	/** Resolves when the initial server sync (and any push it triggers) has settled. */
	initialSync: Promise<void> = Promise.resolve();

	/** Synced keys the user changed on this device and the server has never had (`moonday_settings_dirty`). */
	private dirty: SyncedPreferenceKey[] = [];
	/** Writes that have not reached the server yet (`moonday_settings_pending_sync`). */
	private pending: UserPreferences = {};
	/** What another tab wrote last, until something is changed here. */
	private taken: string | null = null;
	private initialSyncInFlight = false;
	private patchTimer: ReturnType<typeof setTimeout> | null = null;
	private queuedKeys: SyncedPreferenceKey[] = [];

	/** Who reads along when that one answers: for the mood of a message, signs of danger, titles, memories and recaps. */
	helpersOf(answering: ProviderName | undefined) {
		// Nobody reads along where nobody answers.
		if (answering === LOCAL_PROVIDER || !answering) return [];
		const { providers, usual, deeper } = this.offer;
		return providers.filter(
			({ name }) => name !== answering && (name === usual || name === deeper)
		);
	}

	/** One of the services that are set up here. */
	find(name: ProviderName | null | undefined) {
		return this.offer.providers.find((provider) => provider.name === name);
	}

	constructor() {
		if (browser) {
			const saved = parseSettings(deviceStorage.get(SETTINGS_STORAGE_KEY));
			this.take(saved);
			// What was changed in another tab holds here, too. Otherwise the next change here would write the old values back.
			window.addEventListener('storage', ({ key, newValue }) => {
				if (newValue === null) return;
				if (key === SETTINGS_STORAGE_KEY) {
					this.take(parseSettings(newValue));
					this.taken = JSON.stringify(serializeSettings(this));
				}
				if (key === SETTINGS_DIRTY_STORAGE_KEY) this.dirty = parseDirtyKeys(newValue) ?? this.dirty;
				if (key === SETTINGS_PENDING_SYNC_STORAGE_KEY) this.pending = parsePendingSync(newValue);
			});

			const dirty = parseDirtyKeys(deviceStorage.get(SETTINGS_DIRTY_STORAGE_KEY));
			// Missing (not merely empty): first run after upgrade, push pre-existing choices once.
			this.dirty = dirty ?? seedDirtyKeys(pickSyncedPreferences(saved));
			if (dirty === null) this.persistDirty();
			this.pending = parsePendingSync(deviceStorage.get(SETTINGS_PENDING_SYNC_STORAGE_KEY));

			// Auto save settings when changed
			$effect.root(() => {
				$effect(() => {
					const now = serializeSettings(this);
					// Another tab wrote this. Written back, it could undo what was typed there in the meantime.
					if (JSON.stringify(now) === this.taken) return;
					this.taken = null;
					writeStorage(SETTINGS_STORAGE_KEY, now);
				});
			});

			// Before signing in the server knows nobody. The next page is loaded anew.
			if (globalThis.location?.pathname !== '/login') this.initialSync = this.syncFromServer();
		}
	}

	private take(saved: PersistedSettings) {
		// Another tab has chosen, and nobody knows for which conversation.
		if (saved.chosenProvider !== this.chosenProvider) this.chosenIn = null;
		this.chosenProvider = saved.chosenProvider;
		this.responseLanguage = saved.responseLanguage;
		this.voiceInputEnabled = saved.voiceInputEnabled;
		this.voiceOutputEnabled = saved.voiceOutputEnabled;
		this.voiceRate = saved.voiceRate;
		this.voiceName = saved.voiceName;
		this.memoryExtractionEnabled = saved.memoryExtractionEnabled;
		this.proactiveCheckInsEnabled = saved.proactiveCheckInsEnabled;
		this.proactiveCheckInFrequency = saved.proactiveCheckInFrequency;
		this.proactiveCheckInTime = saved.proactiveCheckInTime;
		this.localEmergencyNumber = saved.localEmergencyNumber;
		this.theme = saved.theme;
		this.checkInRemindersEnabled = saved.checkInRemindersEnabled;
		this.onboardingCompleted = saved.onboardingCompleted;
	}

	private persistDirty() {
		writeStorage(SETTINGS_DIRTY_STORAGE_KEY, this.dirty);
	}

	private persistPending() {
		writeStorage(SETTINGS_PENDING_SYNC_STORAGE_KEY, this.pending);
	}

	private applyPreferences(values: UserPreferences) {
		if (values.proactiveCheckInsEnabled !== undefined)
			this.proactiveCheckInsEnabled = values.proactiveCheckInsEnabled;
		if (values.proactiveCheckInFrequency !== undefined)
			this.proactiveCheckInFrequency = values.proactiveCheckInFrequency;
		if (values.proactiveCheckInTime !== undefined)
			this.proactiveCheckInTime = values.proactiveCheckInTime;
		if (values.localEmergencyNumber !== undefined)
			this.localEmergencyNumber = values.localEmergencyNumber;
		if (values.onboardingCompleted !== undefined)
			this.onboardingCompleted = values.onboardingCompleted;
	}

	/**
	 * Initial load: localStorage is a cache, the server wins per key (see
	 * `mergePreferences`). Always ends with `ready = true`, also on failure or timeout.
	 */
	private async syncFromServer() {
		this.initialSyncInFlight = true;
		let server: unknown;
		try {
			const body = await apiJson<{ preferences?: unknown } | null>(SETTINGS_ENDPOINT, {
				signal: AbortSignal.timeout(INITIAL_SYNC_TIMEOUT_MS)
			});
			server = body?.preferences ?? {};
		} catch (error) {
			// Offline, timed out or server error: keep the local values.
			this.initialSyncInFlight = false;
			this.preferencesSyncState = 'error';
			this.ready = true;
			console.warn('Could not load synced settings; using this device’s values.', error);
			return;
		}
		this.initialSyncInFlight = false;

		const { effective, toPush } = mergePreferences({
			local: pickSyncedPreferences(this),
			server,
			dirty: this.dirty,
			pending: this.pending
		});
		this.applyPreferences(effective);
		this.confirm(Object.keys(sanitizePreferences(server)));
		this.ready = true;

		if (Object.keys(toPush).length > 0) {
			await this.pushPreferences(toPush);
		} else {
			this.preferencesSyncState = 'synced';
		}
	}

	/**
	 * After the server's data was replaced or deleted as a whole. What this browser remembers of it goes
	 * first, or the next sync would write deleted values back. The welcome tour does not start again.
	 */
	async reloadPreferences(): Promise<void> {
		this.cancelScheduledPatch();
		this.dirty = [];
		this.persistDirty();
		this.pending = {};
		this.persistPending();
		const { onboardingCompleted } = this;
		this.applyPreferences({ ...pickSyncedPreferences(DEFAULT_SETTINGS), onboardingCompleted });
		await this.syncFromServer();
	}

	private async pushPreferences(patch: UserPreferences) {
		try {
			await apiSend(SETTINGS_ENDPOINT, { method: 'PATCH', body: patch });
			const pending: Record<string, unknown> = { ...this.pending };
			for (const [key, value] of Object.entries(patch)) {
				// A newer local edit queued meanwhile stays pending.
				if (pending[key] === value) delete pending[key];
			}
			this.pending = pending as UserPreferences;
			this.persistPending();
			this.confirm(Object.keys(patch));
			this.preferencesSyncState = 'synced';
		} catch (error) {
			this.pending = { ...this.pending, ...patch };
			this.persistPending();
			this.preferencesSyncState = 'error';
			console.warn('Could not save synced settings; will retry on next load.', error);
		}
	}

	/** The server has these now. When one is missing there later, it was deleted, and this browser must not bring it back. */
	private confirm(keys: string[]) {
		const left = this.dirty.filter((key) => !keys.includes(key) || key in this.pending);
		if (left.length === this.dirty.length) return;
		this.dirty = left;
		this.persistDirty();
	}

	/** Records a local edit of a synced key and schedules a debounced PATCH. */
	private markSynced(key: SyncedPreferenceKey) {
		if (!browser) return;
		if (!this.dirty.includes(key)) this.dirty = [...this.dirty, key];
		this.persistDirty();
		// Until the server has it. The page may be left before it is sent, and what the server says next must not undo it.
		this.pending = { ...this.pending, [key]: pickSyncedPreferences(this)[key] };
		this.persistPending();
		// The merge that follows sends it.
		if (this.initialSyncInFlight) return;
		if (!this.queuedKeys.includes(key)) this.queuedKeys = [...this.queuedKeys, key];
		if (this.patchTimer) clearTimeout(this.patchTimer);
		this.patchTimer = setTimeout(() => {
			this.patchTimer = null;
			const values = pickSyncedPreferences(this);
			const patch: Record<string, unknown> = {};
			for (const queued of this.queuedKeys) patch[queued] = values[queued];
			this.queuedKeys = [];
			void this.pushPreferences(patch as UserPreferences);
		}, PATCH_DEBOUNCE_MS);
	}

	private cancelScheduledPatch() {
		if (this.patchTimer) clearTimeout(this.patchTimer);
		this.patchTimer = null;
		this.queuedKeys = [];
	}

	/** `isHere`: in the open conversation. Otherwise for all that do not belong to the local model. */
	setProvider(provider: ProviderName, isHere = false) {
		this.chosenProvider = provider;
		this.chosenIn = isHere ? (this.openConversation?.id ?? null) : null;
	}

	setResponseLanguage(language: 'auto' | 'en' | 'id') {
		this.responseLanguage = language;
	}

	toggleVoiceInput() {
		this.voiceInputEnabled = !this.voiceInputEnabled;
	}

	toggleVoiceOutput() {
		this.voiceOutputEnabled = !this.voiceOutputEnabled;
	}

	setVoiceRate(rate: number) {
		this.voiceRate = Math.min(1.3, Math.max(0.7, rate));
	}

	setVoiceName(name: string) {
		this.voiceName = name;
	}

	toggleMemoryExtraction() {
		this.memoryExtractionEnabled = !this.memoryExtractionEnabled;
	}

	toggleProactiveCheckIns() {
		this.proactiveCheckInsEnabled = !this.proactiveCheckInsEnabled;
		this.markSynced('proactiveCheckInsEnabled');
	}

	setProactiveCheckInFrequency(frequency: 'daily' | 'weekdays') {
		this.proactiveCheckInFrequency = frequency;
		this.markSynced('proactiveCheckInFrequency');
	}

	setProactiveCheckInTime(time: 'morning' | 'afternoon' | 'evening') {
		this.proactiveCheckInTime = time;
		this.markSynced('proactiveCheckInTime');
	}

	setLocalEmergencyNumber(value: string) {
		this.localEmergencyNumber = sanitizeEmergencyNumber(value);
		this.markSynced('localEmergencyNumber');
	}

	setTheme(theme: ThemePreference) {
		this.theme = theme;
	}

	setCheckInRemindersEnabled(enabled: boolean) {
		this.checkInRemindersEnabled = enabled;
	}

	setOnboardingCompleted(completed: boolean) {
		this.onboardingCompleted = completed;
		this.markSynced('onboardingCompleted');
	}

	/**
	 * Deletes everything on the server, then this browser's own settings. Resolves `false` and keeps
	 * the browser as it is when the server did not confirm, so nobody believes data is gone that is not.
	 */
	async clearAllData(): Promise<boolean> {
		if (!browser) return false;
		// A late debounced PATCH must not re-create preferences after the reset.
		this.cancelScheduledPatch();
		try {
			await deleteStoredData('everything');
		} catch (error) {
			console.error('Failed to clear the data:', error);
			return false;
		}
		deviceStorage.clear();
		forgetLanguage();
		reloadOtherTabs();
		window.location.reload();
		return true;
	}
}

export const settingsStore = new SettingsStore();
