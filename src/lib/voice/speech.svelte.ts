import { browser } from '$app/environment';
import { apiRequest, ApiRequestError, isAbortError } from '$lib/api/client';
import { currentLocale, t } from '$lib/i18n';
import { buildAmplitudeEnvelope, envelopeSource } from '$lib/moon/audioLevel';
import { settingsStore } from '$lib/stores/settings.svelte';
import { uiStore } from '$lib/stores/ui.svelte';
import { chooseVoice, speaksLanguage } from './choose-voice';
import { intoPieces, speakable, spokenLanguage } from './speech-text';

const ENVELOPE_WINDOWS_PER_SECOND = 50;
/** How long to leave the local voice service alone after it did not answer. */
const REST_MS = 5 * 60 * 1000;

type Clip = { blob: Blob };

/**
 * Reads replies aloud. English is read by the local voice service (Kokoro) when it runs, everything else, and
 * English too when it does not, by a voice of the browser. A newer request always replaces an older one.
 */
export class Speech {
	isSupported = $state(false);
	/** `blocked` when the browser wants a tap before it plays anything. */
	state = $state<'idle' | 'preparing' | 'speaking' | 'blocked'>('idle');
	/** What is being read, as whoever asked for it named it. */
	subject = $state<string | null>(null);
	/** Who reads, or read last. */
	reader = $state<{ kind: 'moonday' } | { kind: 'browser'; name: string } | null>(null);
	errorMessage = $state<string | null>(null);
	voices = $state.raw<SpeechSynthesisVoice[]>([]);

	readonly isBusy = $derived(this.state === 'preparing' || this.state === 'speaking');
	readonly isSpeaking = $derived(this.state === 'speaking');

	private audio: HTMLAudioElement | null = null;
	private audioUrl: string | null = null;
	private request: AbortController | null = null;
	private attempt = 0;
	private restsUntil = 0;

	constructor() {
		this.initialize();
	}

	initialize() {
		if (!browser || !window.speechSynthesis) return;
		this.isSupported = true;
		const loadVoices = () => (this.voices = window.speechSynthesis.getVoices());
		loadVoices();
		// Chrome only knows them a moment later.
		window.speechSynthesis.onvoiceschanged = loadVoices;
	}

	/** `isAutomatic` when nobody asked for this very text to be read. */
	async speak(
		text: string,
		{ isAutomatic = false, subject = null }: { isAutomatic?: boolean; subject?: string | null } = {}
	): Promise<void> {
		if (!browser || (isAutomatic && !settingsStore.voiceOutputEnabled)) return;
		if (this.state === 'blocked' && this.audio && this.subject === subject) {
			return this.play(this.audio).catch(() => this.fail(t.voice.cannotPlay));
		}
		this.stop();
		const words = speakable(text);
		if (!words) return;

		this.errorMessage = null;
		this.subject = subject;
		const attempt = this.attempt;
		const pieces = intoPieces(words);
		const language = spokenLanguage(words, settingsStore.responseLanguage, currentLocale());
		if (this.canUseLocalVoice(language)) {
			const unread = await this.readLocally(pieces, attempt);
			if (attempt !== this.attempt || unread.length === 0) return;
			// The service is not there. The browser goes on where it stopped.
			this.readWithBrowser(unread, language, isAutomatic, attempt);
			return;
		}
		this.readWithBrowser(pieces, language, isAutomatic, attempt);
	}

	/** Its voices only speak English, and a voice the user chose for English comes first. */
	private canUseLocalVoice(language: string): boolean {
		if (language !== 'en-US' || typeof Audio === 'undefined') return false;
		if (Date.now() < this.restsUntil) return false;
		const chosen = this.voices.find(({ name }) => name === settingsStore.voiceName);
		return !chosen || !speaksLanguage(chosen, language);
	}

	/** Resolves to what is left when the service fails, and to nothing when all of it was read. */
	private async readLocally(pieces: string[], attempt: number): Promise<string[]> {
		this.state = 'preparing';
		this.request = new AbortController();
		const { signal } = this.request;
		const make = (piece: string | undefined): Promise<Clip | Error> | null =>
			piece === undefined ? null : this.synthesize(piece, signal).catch((error: Error) => error);
		let next = make(pieces[0]);
		for (let index = 0; index < pieces.length; index++) {
			const clip = await next!;
			if (attempt !== this.attempt) return [];
			if (clip instanceof Error) {
				if (!isAbortError(clip)) this.restsUntil = Date.now() + REST_MS;
				return pieces.slice(index);
			}
			// The one after it is made while this one plays, so there is no gap.
			next = make(pieces[index + 1]);
			this.reader = { kind: 'moonday' };
			const wasPlayed = await this.playClip(clip, attempt);
			if (attempt !== this.attempt) return [];
			if (!wasPlayed) {
				this.fail(t.voice.cannotPlay);
				return [];
			}
			if (index + 1 < pieces.length) this.state = 'preparing';
		}
		this.end();
		return [];
	}

	private async synthesize(text: string, signal: AbortSignal): Promise<Clip> {
		const response = await apiRequest('/api/speech', {
			method: 'POST',
			body: {
				text,
				speed: settingsStore.voiceRate,
				lang: 'en-us',
				mustStay: settingsStore.staysHere
			},
			signal
		});
		const blob = await response.blob();
		if (!blob.size) throw new ApiRequestError('NO_AUDIO', t.voice.noAudio, 502);
		return { blob };
	}

	/** Resolves when it has been heard to its end, or `false` when it cannot be played. */
	private playClip({ blob }: Clip, attempt: number): Promise<boolean> {
		return new Promise((resolve) => {
			const url = URL.createObjectURL(blob);
			const audio = new Audio(url);
			this.audio = audio;
			this.audioUrl = url;
			const finish = (wasPlayed: boolean) => {
				if (this.audio === audio) this.releaseAudio();
				resolve(wasPlayed);
			};
			audio.onended = () => finish(true);
			audio.onerror = () => finish(false);
			audio.onplay = () => {
				if (this.audio === audio) this.state = 'speaking';
			};
			// Lip-sync: the same sound is decoded beside it. Playing never waits for this, and the element
			// itself is never routed through an AudioContext.
			void buildAmplitudeEnvelope(blob, ENVELOPE_WINDOWS_PER_SECOND)
				.catch(() => null)
				.then((envelope) => {
					if (!envelope || this.audio !== audio || attempt !== this.attempt) return;
					uiStore.audioLevel?.dispose();
					uiStore.audioLevel = envelopeSource(envelope, ENVELOPE_WINDOWS_PER_SECOND, () =>
						audio.paused ? NaN : audio.currentTime
					);
				});
			void this.play(audio).catch(() => finish(false));
		});
	}

	private async play(audio: HTMLAudioElement): Promise<void> {
		try {
			await audio.play();
			if (this.audio !== audio) return;
			this.errorMessage = null;
			this.state = 'speaking';
		} catch (error) {
			if (this.audio !== audio) return;
			if (!(error instanceof DOMException && error.name === 'NotAllowedError')) throw error;
			// It waits for a tap; the clip stays ready.
			this.state = 'blocked';
			this.errorMessage = t.voice.autoplayBlocked;
		}
	}

	private readWithBrowser(
		pieces: string[],
		language: string,
		isAutomatic: boolean,
		attempt: number
	): void {
		if (!window.speechSynthesis) return this.fail(isAutomatic ? null : t.voice.noVoiceAtAll);
		const voice = chooseVoice(
			this.voices.length ? this.voices : window.speechSynthesis.getVoices(),
			{
				language,
				chosenName: settingsStore.voiceName,
				mustStay: settingsStore.staysHere,
				isAutomatic
			}
		);
		// Nobody asked, so there is nothing to explain.
		if (!voice) return this.fail(isAutomatic ? null : this.whyNoVoice(language));

		this.reader = { kind: 'browser', name: voice.name };
		pieces.forEach((piece, index) => {
			const utterance = new SpeechSynthesisUtterance(piece);
			utterance.lang = language;
			utterance.rate = settingsStore.voiceRate;
			utterance.pitch = 1.0;
			utterance.voice = voice;
			utterance.onstart = () => {
				if (attempt === this.attempt) this.state = 'speaking';
			};
			// Word boundaries drive the moon's mouth.
			utterance.onboundary = ({ name, charLength }: SpeechSynthesisEvent) => {
				uiStore.mouth.pulse(
					name === 'word' ? 0.55 + Math.min(0.35, (charLength ?? 4) * 0.05) : 0.3
				);
			};
			utterance.onend = () => {
				if (attempt === this.attempt && index === pieces.length - 1) this.end();
			};
			utterance.onerror = ({ error }: SpeechSynthesisErrorEvent) => {
				if (attempt !== this.attempt || error === 'canceled' || error === 'interrupted') return;
				window.speechSynthesis.cancel();
				this.fail(
					error === 'not-allowed' ? t.voice.autoplayBlocked : t.voice.cannotSpeak(error || '?')
				);
			};
			window.speechSynthesis.speak(utterance);
		});
	}

	private whyNoVoice(language: string): string {
		const isOnlineOnly = this.voices.some((voice) => speaksLanguage(voice, language));
		if (isOnlineOnly) return t.voice.noLocalVoice;
		return language === 'id-ID' ? t.voice.noIndonesianVoice : t.voice.noEnglishVoice;
	}

	private end() {
		this.attempt++;
		this.state = 'idle';
		this.subject = null;
	}

	private fail(message: string | null) {
		this.end();
		this.errorMessage = message;
	}

	private releaseAudio() {
		this.audio = null;
		if (this.audioUrl) URL.revokeObjectURL(this.audioUrl);
		this.audioUrl = null;
		uiStore.audioLevel?.dispose();
		uiStore.audioLevel = null;
	}

	stop(): void {
		this.attempt++;
		this.request?.abort();
		this.request = null;
		if (this.audio) {
			this.audio.pause();
			this.audio.currentTime = 0;
		}
		this.releaseAudio();
		if (browser && window.speechSynthesis) window.speechSynthesis.cancel();
		this.state = 'idle';
		this.subject = null;
	}
}

export const speech = new Speech();
