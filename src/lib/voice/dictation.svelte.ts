import { browser } from '$app/environment';
import { apiJson, describeError, isAbortError } from '$lib/api/client';
import { t } from '$lib/i18n';
import { settingsStore } from '$lib/stores/settings.svelte';
import { speech } from './speech.svelte';

/** Long enough for a long thought, short enough that nobody forgets the microphone. */
export const MAX_RECORDING_SECONDS = 300;

/** In order of preference; Safari only knows the last one. */
const FORMATS = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', 'audio/mp4'];

/**
 * Speaking instead of typing: record, turn into text, and hand it over for review. Nothing is ever sent as a
 * message by itself. Every step can be stopped, and a recording that could not be turned into text is kept in
 * memory until it worked or was thrown away.
 */
export class Dictation {
	isSupported = $state(false);
	state = $state<'idle' | 'starting' | 'listening' | 'transcribing'>('idle');
	/** Whole seconds since the recording began. */
	seconds = $state(0);
	/** What was understood last, until it is sent or discarded. */
	transcript = $state('');
	errorMessage = $state<string | null>(null);
	/** There is a recording that has not become text yet. */
	canRetry = $state(false);

	/** Gets the text of each finished recording. */
	onTranscript: ((text: string) => void) | null = null;

	readonly isListening = $derived(this.state === 'starting' || this.state === 'listening');
	readonly isTranscribing = $derived(this.state === 'transcribing');

	private recorder: MediaRecorder | null = null;
	private stream: MediaStream | null = null;
	private recording: Blob | null = null;
	private request: AbortController | null = null;
	private clock: ReturnType<typeof setInterval> | null = null;
	/** Whatever was started before a higher number no longer counts. */
	private attempt = 0;

	constructor() {
		this.initialize();
	}

	initialize() {
		if (!browser) return;
		this.isSupported =
			!!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
	}

	async start(): Promise<void> {
		this.initialize();
		if (!this.isSupported) {
			this.errorMessage = t.voice.cannotRecord;
			return;
		}
		if (this.state !== 'idle') return;
		// Otherwise it would hear itself.
		speech.stop();
		this.discardRecording();
		this.transcript = '';
		this.errorMessage = null;
		this.state = 'starting';
		const attempt = ++this.attempt;
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			if (attempt !== this.attempt) {
				stream.getTracks().forEach((track) => track.stop());
				return;
			}
			this.stream = stream;
			this.record(stream, attempt);
		} catch (error) {
			if (attempt !== this.attempt) return;
			this.release();
			this.state = 'idle';
			this.errorMessage =
				error instanceof DOMException && error.name === 'NotAllowedError'
					? t.voice.microphoneDenied
					: t.voice.microphoneBusy;
		}
	}

	private record(stream: MediaStream, attempt: number) {
		const mimeType = FORMATS.find((format) => MediaRecorder.isTypeSupported?.(format));
		const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
		const chunks: Blob[] = [];
		recorder.ondataavailable = ({ data }) => {
			if (data.size > 0) chunks.push(data);
		};
		// Also when the microphone is unplugged: what was said until then still counts.
		recorder.onstop = async () => {
			if (attempt !== this.attempt) return;
			this.release();
			if (chunks.length === 0) {
				this.state = 'idle';
				this.errorMessage = t.voice.noSpeech;
				return;
			}
			const type = (recorder.mimeType || mimeType || chunks[0].type || 'audio/webm').split(';')[0];
			this.recording = new Blob(chunks, { type });
			await this.transcribe();
		};
		this.recorder = recorder;
		recorder.start();
		this.state = 'listening';
		this.seconds = 0;
		const began = Date.now();
		this.clock = setInterval(() => {
			this.seconds = Math.floor((Date.now() - began) / 1000);
			if (this.seconds >= MAX_RECORDING_SECONDS) this.finish();
		}, 250);
	}

	/** Done speaking: now turn it into text. */
	finish(): void {
		if (this.state === 'starting') return this.cancel();
		if (this.state === 'listening' && this.recorder?.state === 'recording') this.recorder.stop();
	}

	/** Stops whatever is going on and keeps nothing of it. */
	cancel(): void {
		this.attempt++;
		this.request?.abort();
		this.request = null;
		if (this.recorder?.state === 'recording') this.recorder.stop();
		this.release();
		this.discardRecording();
		this.transcript = '';
		this.errorMessage = null;
		this.state = 'idle';
	}

	/** Another try with the same recording. */
	async retry(): Promise<void> {
		if (this.state === 'idle' && this.recording) await this.transcribe();
	}

	private async transcribe(): Promise<void> {
		const recording = this.recording!;
		const attempt = this.attempt;
		this.state = 'transcribing';
		this.errorMessage = null;
		this.canRetry = false;
		this.request = new AbortController();
		try {
			const form = new FormData();
			form.append('audio', recording, 'dictation');
			form.append('language', settingsStore.responseLanguage);
			// The server refuses if the words are to stay with a model on this machine.
			const { meantFor, isChosenHere, openConversation } = settingsStore;
			if (meantFor) form.append('provider', meantFor);
			form.append('isChosenHere', String(isChosenHere));
			if (openConversation) form.append('conversationId', openConversation.id);
			const { text } = await apiJson<{ text?: string }>('/api/transcribe', {
				method: 'POST',
				body: form,
				signal: this.request.signal
			});
			if (attempt !== this.attempt) return;
			this.discardRecording();
			this.transcript = String(text ?? '').trim();
			if (this.transcript) this.onTranscript?.(this.transcript);
			else this.errorMessage = t.voice.noSpeech;
		} catch (error) {
			if (attempt !== this.attempt || isAbortError(error)) return;
			this.canRetry = true;
			this.errorMessage = describeError(error, t.voice.transcribeUnreachable);
		} finally {
			if (attempt === this.attempt) this.state = 'idle';
		}
	}

	dismissError(): void {
		this.errorMessage = null;
		this.discardRecording();
	}

	private discardRecording() {
		this.recording = null;
		this.canRetry = false;
	}

	private release() {
		if (this.clock) clearInterval(this.clock);
		this.clock = null;
		this.stream?.getTracks().forEach((track) => track.stop());
		this.stream = null;
		this.recorder = null;
	}
}

export const dictation = new Dictation();
