import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: true }));

class MockSpeechSynthesisUtterance {
	text: string;
	lang = '';
	rate = 1;
	pitch = 1;
	voice: SpeechSynthesisVoice | null = null;
	onstart: (() => void) | null = null;
	onend: (() => void) | null = null;
	onerror: ((event: { error: string }) => void) | null = null;
	onboundary: ((event: { name: string; charLength?: number }) => void) | null = null;
	constructor(text: string) {
		this.text = text;
	}
}

const flush = async () => {
	for (let i = 0; i < 10; i++) await new Promise((resolve) => setTimeout(resolve, 0));
};

type Internals = { audio: HTMLAudioElement | null };

const mockSpeechSynthesis = {
	speak: vi.fn(),
	cancel: vi.fn(),
	getVoices: vi
		.fn()
		.mockReturnValue([{ name: 'On this device', lang: 'en-US', localService: true }])
};

Object.defineProperty(globalThis, 'window', {
	configurable: true,
	value: { speechSynthesis: mockSpeechSynthesis, addEventListener: () => {} }
});
Object.defineProperty(globalThis, 'navigator', {
	configurable: true,
	value: { language: 'en-US' }
});
globalThis.localStorage = {
	getItem: () => null,
	setItem: () => {},
	clear: () => {},
	removeItem: () => {},
	key: () => null,
	length: 0
};
globalThis.SpeechSynthesisUtterance =
	MockSpeechSynthesisUtterance as typeof SpeechSynthesisUtterance;

describe('reading aloud', () => {
	beforeEach(async () => {
		vi.clearAllMocks();
		const { uiStore } = await import('../lib/stores/ui.svelte');
		uiStore.reset();
	});

	it('keeps the full reply available for speech output', async () => {
		const { Speech } = await import('../lib/voice/speech.svelte');
		const store = new Speech();
		void store.speak('One. Two. Three. Four.');
		const utterance = mockSpeechSynthesis.speak.mock.calls.at(-1)?.[0] as
			MockSpeechSynthesisUtterance | undefined;
		expect(utterance).toBeDefined();
		expect(utterance!.text).toBe('One. Two. Three. Four.');
	});

	it('uses the same-origin local speech route for English when audio playback is available', async () => {
		class MockAudio {
			onended: (() => void) | null = null;
			onerror: (() => void) | null = null;
			currentTime = 0;
			play = vi.fn().mockResolvedValue(undefined);
			pause = vi.fn();
			constructor(public source: string) {}
		}
		Object.defineProperty(globalThis, 'Audio', {
			configurable: true,
			value: MockAudio
		});
		Object.assign(globalThis.URL, {
			createObjectURL: vi.fn().mockReturnValue('blob:moonday-audio'),
			revokeObjectURL: vi.fn()
		});
		globalThis.fetch = vi.fn().mockResolvedValue({
			ok: true,
			blob: async () => new Blob(['audio'], { type: 'audio/wav' })
		});

		const { Speech } = await import('../lib/voice/speech.svelte');
		const store = new Speech();
		void store.speak('Hello from local MOONDAY.');
		await flush();

		expect(globalThis.fetch).toHaveBeenCalledWith(
			'/api/speech',
			expect.objectContaining({ method: 'POST' })
		);
		expect((store as unknown as Internals).audio).toBeInstanceOf(MockAudio);
		Reflect.deleteProperty(globalThis, 'Audio');
	});

	it('does not report expected speech cancellation as a playback failure', async () => {
		const { Speech } = await import('../lib/voice/speech.svelte');
		const store = new Speech();
		void store.speak('Hello there.');
		const utterance = mockSpeechSynthesis.speak.mock.calls.at(-1)?.[0] as
			MockSpeechSynthesisUtterance | undefined;
		expect(utterance).toBeDefined();
		expect(utterance!.onerror).toBeDefined();
		utterance!.onerror!({ error: 'canceled' });
		expect(store.errorMessage).toBeNull();
	});

	it('pulses the moon mouth on speech word boundaries without an AudioContext', async () => {
		expect(typeof (globalThis as { AudioContext?: unknown }).AudioContext).toBe('undefined');
		const { Speech } = await import('../lib/voice/speech.svelte');
		const { uiStore } = await import('../lib/stores/ui.svelte');
		const store = new Speech();
		void store.speak('Hello there.');
		const utterance = mockSpeechSynthesis.speak.mock.calls.at(-1)?.[0] as
			MockSpeechSynthesisUtterance | undefined;
		expect(utterance?.onboundary).toBeTypeOf('function');

		const pulse = vi.spyOn(uiStore.mouth, 'pulse');
		expect(() => utterance!.onboundary!({ name: 'word', charLength: 5 })).not.toThrow();
		expect(pulse).toHaveBeenLastCalledWith(0.8);
		expect(uiStore.mouth.sample()).toBeGreaterThan(0.5);

		utterance!.onboundary!({ name: 'sentence' });
		expect(pulse).toHaveBeenLastCalledWith(0.3);
		pulse.mockRestore();
	});

	describe('Kokoro lip-sync envelope', () => {
		const SAMPLE_RATE = 24_000;

		class LipSyncAudio {
			static instances: LipSyncAudio[] = [];
			onended: (() => void) | null = null;
			onerror: (() => void) | null = null;
			onplay: (() => void) | null = null;
			currentTime = 0;
			paused = true;
			play = vi.fn(async () => {
				this.paused = false;
				this.onplay?.();
			});
			pause = vi.fn(() => {
				this.paused = true;
			});
			constructor(public source: string) {
				LipSyncAudio.instances.push(this);
			}
		}

		/** One second: silence for the first half, a 440 Hz tone for the second. */
		function halfToneBuffer() {
			const data = new Float32Array(SAMPLE_RATE);
			for (let i = SAMPLE_RATE / 2; i < SAMPLE_RATE; i++) {
				data[i] = 0.2 * Math.sin((2 * Math.PI * 440 * i) / SAMPLE_RATE);
			}
			return {
				numberOfChannels: 1,
				length: data.length,
				sampleRate: SAMPLE_RATE,
				duration: 1,
				getChannelData: () => data
			};
		}

		let decodeAudioData: ReturnType<typeof vi.fn>;

		function installOfflineContext() {
			decodeAudioData = vi.fn(async () => halfToneBuffer());
			class MockOfflineAudioContext {
				decodeAudioData = decodeAudioData;
			}
			Object.defineProperty(globalThis, 'OfflineAudioContext', {
				configurable: true,
				value: MockOfflineAudioContext
			});
		}

		// Two sentences that exceed one 280-character chunk, so Kokoro plays two chunks.
		const longReply = `${'Hello from the first local MOONDAY chunk '.repeat(5).trim()}. ${'And this is the second spoken chunk for the moon '.repeat(4).trim()}.`;

		beforeEach(() => {
			LipSyncAudio.instances = [];
			Object.defineProperty(globalThis, 'Audio', { configurable: true, value: LipSyncAudio });
			Object.assign(globalThis.URL, {
				createObjectURL: vi.fn().mockReturnValue('blob:moonday-audio'),
				revokeObjectURL: vi.fn()
			});
			globalThis.fetch = vi.fn().mockImplementation(async () => ({
				ok: true,
				blob: async () => new Blob(['audio'], { type: 'audio/wav' })
			}));
		});

		afterEach(() => {
			Reflect.deleteProperty(globalThis, 'Audio');
			Reflect.deleteProperty(globalThis, 'OfflineAudioContext');
		});

		it('leaves the Kokoro path unchanged and audioLevel null without OfflineAudioContext', async () => {
			const { Speech } = await import('../lib/voice/speech.svelte');
			const { uiStore } = await import('../lib/stores/ui.svelte');
			const store = new Speech();
			void store.speak('Hello from local MOONDAY.');
			await flush();
			const [audio] = LipSyncAudio.instances;
			expect(audio.play).toHaveBeenCalledTimes(1);
			expect(store.isSpeaking).toBe(true);
			expect((store as unknown as Internals).audio).toBe(audio);
			expect(uiStore.audioLevel).toBeNull();
		});

		it('follows currentTime once decoded, closes while paused, and clears on end', async () => {
			installOfflineContext();
			const { Speech } = await import('../lib/voice/speech.svelte');
			const { uiStore } = await import('../lib/stores/ui.svelte');
			const store = new Speech();
			void store.speak('Hello from local MOONDAY.');
			await flush();
			const [audio] = LipSyncAudio.instances;
			expect(audio.play).toHaveBeenCalledTimes(1);
			expect(decodeAudioData).toHaveBeenCalledTimes(1);
			expect(uiStore.audioLevel).not.toBeNull();

			audio.currentTime = 0.2;
			expect(uiStore.audioLevel!.sample()).toBe(0);
			audio.currentTime = 0.8;
			expect(uiStore.audioLevel!.sample()).toBeGreaterThan(0.5);
			audio.paused = true;
			expect(uiStore.audioLevel!.sample()).toBe(0);
			audio.paused = false;

			const source = uiStore.audioLevel!;
			audio.onended?.();
			expect(uiStore.audioLevel).toBeNull();
			expect(source.sample()).toBe(0);
		});

		it('keeps playback unaffected when decoding rejects', async () => {
			installOfflineContext();
			decodeAudioData.mockImplementation(async () => {
				throw new DOMException('bad data', 'EncodingError');
			});
			const { Speech } = await import('../lib/voice/speech.svelte');
			const { uiStore } = await import('../lib/stores/ui.svelte');
			const store = new Speech();
			void store.speak('Hello from local MOONDAY.');
			await flush();
			const [audio] = LipSyncAudio.instances;
			expect(audio.play).toHaveBeenCalledTimes(1);
			expect(store.isSpeaking).toBe(true);
			expect(store.errorMessage).toBeNull();
			expect(uiStore.audioLevel).toBeNull();
		});

		it('disposes and clears the source when speech is stopped mid-chunk', async () => {
			installOfflineContext();
			const { Speech } = await import('../lib/voice/speech.svelte');
			const { uiStore } = await import('../lib/stores/ui.svelte');
			const store = new Speech();
			void store.speak('Hello from local MOONDAY.');
			await flush();
			const source = uiStore.audioLevel;
			expect(source).not.toBeNull();
			LipSyncAudio.instances[0].currentTime = 0.8;
			const dispose = vi.spyOn(source!, 'dispose');

			store.stop();
			expect(dispose).toHaveBeenCalled();
			expect(uiStore.audioLevel).toBeNull();
			expect(source!.sample()).toBe(0);
		});

		it('ignores a late decode for a superseded chunk', async () => {
			installOfflineContext();
			let resolveFirst: (buffer: unknown) => void = () => {};
			decodeAudioData.mockImplementationOnce(
				() => new Promise((resolve) => (resolveFirst = resolve))
			);
			const { Speech } = await import('../lib/voice/speech.svelte');
			const { uiStore } = await import('../lib/stores/ui.svelte');
			const store = new Speech();
			void store.speak(longReply);
			await flush();
			const [first] = LipSyncAudio.instances;
			expect(uiStore.audioLevel).toBeNull();

			first.onended?.();
			await flush();
			const second = LipSyncAudio.instances[1];
			expect(second).toBeDefined();
			expect((store as unknown as Internals).audio).toBe(second);
			const current = uiStore.audioLevel;
			expect(current).not.toBeNull();

			resolveFirst(halfToneBuffer());
			await flush();
			expect(uiStore.audioLevel).toBe(current);
			second.currentTime = 0.8;
			expect(uiStore.audioLevel!.sample()).toBeGreaterThan(0.5);
		});

		describe('who reads', () => {
			const voice = (name: string, lang: string, localService = true) => ({
				name,
				lang,
				localService
			});
			const down = async () => ({
				ok: false,
				status: 503,
				headers: new Headers(),
				json: async () => ({ error: { code: 'LOCAL_TTS_UNAVAILABLE', message: 'Not there' } })
			});
			const spoken = () =>
				mockSpeechSynthesis.speak.mock.calls.map(
					([utterance]) => utterance as MockSpeechSynthesisUtterance
				);

			afterEach(async () => {
				const { settingsStore } = await import('../lib/stores/settings.svelte');
				settingsStore.voiceName = '';
				settingsStore.voiceOutputEnabled = false;
				settingsStore.responseLanguage = 'auto';
				vi.useRealTimers();
			});

			it('is the browser when the local voice does not answer, without asking it again for a while', async () => {
				globalThis.fetch = vi.fn().mockImplementation(down);
				const { Speech } = await import('../lib/voice/speech.svelte');
				const store = new Speech();
				await store.speak('Hello from the browser.');
				expect(spoken().map(({ text }) => text)).toEqual(['Hello from the browser.']);
				expect(store.reader).toEqual({ kind: 'browser', name: 'On this device' });
				expect(store.errorMessage).toBeNull();

				await store.speak('Once more.');
				expect(globalThis.fetch).toHaveBeenCalledTimes(1);
				expect(spoken()).toHaveLength(2);
			});

			it('goes on where the local voice stopped, and repeats nothing', async () => {
				let requests = 0;
				globalThis.fetch = vi
					.fn()
					.mockImplementation(async () =>
						requests++ === 0
							? { ok: true, blob: async () => new Blob(['audio'], { type: 'audio/wav' }) }
							: down()
					);
				const { Speech } = await import('../lib/voice/speech.svelte');
				const store = new Speech();
				void store.speak(longReply);
				await flush();
				expect(store.reader).toEqual({ kind: 'moonday' });
				LipSyncAudio.instances[0].onended?.();
				await flush();
				const [rest] = spoken();
				expect(rest.text).toMatch(/^And this is the second/);
				expect(spoken()).toHaveLength(1);
			});

			it('is a voice of the right language, whatever voice was picked', async () => {
				mockSpeechSynthesis.getVoices.mockReturnValue([
					voice('Samantha', 'en-US'),
					voice('Damayanti', 'id-ID')
				]);
				const { settingsStore } = await import('../lib/stores/settings.svelte');
				const { Speech } = await import('../lib/voice/speech.svelte');
				settingsStore.voiceName = 'Samantha';
				const store = new Speech();
				await store.speak('Aku senang kamu cerita.');
				expect(spoken()[0]).toMatchObject({ lang: 'id-ID', voice: { name: 'Damayanti' } });

				// Picked on purpose for English, it reads English instead of the local voice.
				await store.speak('I am glad you told me.');
				expect(globalThis.fetch).not.toHaveBeenCalled();
				expect(spoken()[1]).toMatchObject({ lang: 'en-US', voice: { name: 'Samantha' } });
				mockSpeechSynthesis.getVoices.mockReturnValue([voice('On this device', 'en-US')]);
			});

			it('says why nobody reads when somebody asked, and is quiet when nobody did', async () => {
				const { settingsStore } = await import('../lib/stores/settings.svelte');
				const { Speech } = await import('../lib/voice/speech.svelte');
				const store = new Speech();
				await store.speak('Aku senang kamu cerita.');
				expect(store.errorMessage).toContain('no Indonesian voice');
				expect(store.state).toBe('idle');

				settingsStore.voiceOutputEnabled = true;
				await store.speak('Aku senang kamu cerita.', { isAutomatic: true });
				expect(store.errorMessage).toBeNull();
				expect(spoken()).toHaveLength(0);
			});
		});

		it('reads nothing by itself until that is turned on, but always when asked', async () => {
			const { settingsStore } = await import('../lib/stores/settings.svelte');
			const { Speech } = await import('../lib/voice/speech.svelte');
			const store = new Speech();
			expect(settingsStore.voiceOutputEnabled).toBe(false);
			await store.speak('Hello.', { isAutomatic: true });
			expect(globalThis.fetch).not.toHaveBeenCalled();
			void store.speak('Hello.');
			await flush();
			expect(globalThis.fetch).toHaveBeenCalledTimes(1);
			store.stop();
		});

		it('waits for a tap when the browser wants one, and another reply replaces it', async () => {
			const { Speech } = await import('../lib/voice/speech.svelte');
			const store = new Speech();
			let isAllowed = false;
			class Guarded extends LipSyncAudio {
				play = vi.fn(async () => {
					if (!isAllowed) throw new DOMException('Not yet', 'NotAllowedError');
					this.paused = false;
					this.onplay?.();
				});
			}
			Object.defineProperty(globalThis, 'Audio', { configurable: true, value: Guarded });
			void store.speak('First reply.', { subject: 'one' });
			await flush();
			expect(store.state).toBe('blocked');
			expect(store.errorMessage).toContain('Speak response');

			isAllowed = true;
			void store.speak('First reply.', { subject: 'one' });
			await flush();
			expect(LipSyncAudio.instances).toHaveLength(1);
			expect(store.state).toBe('speaking');
			expect(store.errorMessage).toBeNull();

			void store.speak('Second reply.', { subject: 'two' });
			await flush();
			expect(LipSyncAudio.instances).toHaveLength(2);
			expect(LipSyncAudio.instances[0].pause).toHaveBeenCalled();
			expect(store.subject).toBe('two');
			store.stop();
			expect(store.subject).toBeNull();
			expect(store.isBusy).toBe(false);
		});
	});
});
