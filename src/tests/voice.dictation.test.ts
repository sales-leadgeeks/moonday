import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: true }));

class MockMediaRecorder {
	static isTypeSupported = vi.fn().mockReturnValue(true);
	state: 'inactive' | 'recording' = 'inactive';
	ondataavailable: ((event: { data: Blob }) => void) | null = null;
	onstop: (() => Promise<void> | void) | null = null;
	mimeType: string;
	constructor(
		public stream: MediaStream,
		public options?: MediaRecorderOptions
	) {
		this.mimeType = options?.mimeType ?? '';
		MockMediaRecorder.last = this;
	}
	static last: MockMediaRecorder;
	start = vi.fn(() => (this.state = 'recording'));
	stop = vi.fn(() => {
		this.state = 'inactive';
		this.ondataavailable?.({ data: MockMediaRecorder.heard });
		void this.onstop?.();
	});
	static heard = new Blob(['audio'], { type: 'audio/webm' });
}

const mockTrackStop = vi.fn();
const mockStream = { getTracks: () => [{ stop: mockTrackStop }] } as unknown as MediaStream;
let mockGetUserMedia: ReturnType<typeof vi.fn>;
Object.defineProperty(globalThis, 'window', {
	configurable: true,
	value: { addEventListener: () => {} }
});
globalThis.localStorage = {
	getItem: () => null,
	setItem: () => {},
	clear: () => {},
	removeItem: () => {},
	key: () => null,
	length: 0
};

const answer = (text: string) => ({ ok: true, json: async () => ({ text }) });
const settled = () => vi.advanceTimersByTimeAsync(0);

describe('dictation', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.useFakeTimers();
		mockGetUserMedia = vi.fn().mockResolvedValue(mockStream);
		Object.defineProperty(globalThis, 'navigator', {
			configurable: true,
			value: { language: 'en-US', mediaDevices: { getUserMedia: mockGetUserMedia } }
		});
		Object.defineProperty(globalThis, 'MediaRecorder', {
			configurable: true,
			value: MockMediaRecorder
		});
		MockMediaRecorder.isTypeSupported.mockReturnValue(true);
		MockMediaRecorder.heard = new Blob(['audio'], { type: 'audio/webm' });
		globalThis.fetch = vi.fn().mockResolvedValue(answer('Recorded words'));
	});
	afterEach(() => {
		vi.useRealTimers();
		Reflect.deleteProperty(globalThis, 'MediaRecorder');
	});

	async function listening() {
		const { Dictation } = await import('../lib/voice/dictation.svelte');
		const dictation = new Dictation();
		await dictation.start();
		return dictation;
	}

	it('uses MediaRecorder when microphone recording is available', async () => {
		const dictation = await listening();
		expect(dictation.isSupported).toBe(true);
		expect(mockGetUserMedia).toHaveBeenCalledWith({ audio: true });
		expect(dictation.state).toBe('listening');
		expect(MockMediaRecorder.last.start).toHaveBeenCalled();
	});

	it('posts the stopped recording and exposes an editable transcript', async () => {
		const dictation = await listening();
		dictation.onTranscript = vi.fn();
		dictation.finish();
		expect(dictation.isTranscribing).toBe(true);
		await settled();
		expect(globalThis.fetch).toHaveBeenCalledWith(
			'/api/transcribe',
			expect.objectContaining({ method: 'POST' })
		);
		expect(dictation.transcript).toBe('Recorded words');
		expect(dictation.onTranscript).toHaveBeenCalledWith('Recorded words');
		expect(mockTrackStop).toHaveBeenCalled();
		expect(dictation.state).toBe('idle');
	});

	it('reports a microphone permission failure without leaving the recorder stuck', async () => {
		mockGetUserMedia.mockRejectedValue(new DOMException('Denied', 'NotAllowedError'));
		const dictation = await listening();
		expect(dictation.isListening).toBe(false);
		expect(dictation.state).toBe('idle');
		expect(dictation.errorMessage).toContain('Microphone access was denied');
	});

	it('keeps the recording when it could not become text, and tries again with it', async () => {
		vi.mocked(globalThis.fetch).mockRejectedValueOnce(new TypeError('fetch failed'));
		const dictation = await listening();
		dictation.finish();
		await settled();
		expect(dictation).toMatchObject({ state: 'idle', canRetry: true, transcript: '' });
		expect(dictation.errorMessage).toBeTruthy();

		await dictation.retry();
		expect(dictation).toMatchObject({ canRetry: false, transcript: 'Recorded words' });
		expect(dictation.errorMessage).toBeNull();
		expect(mockGetUserMedia).toHaveBeenCalledTimes(1);
		// Once it is text, the recording is gone.
		await dictation.retry();
		expect(globalThis.fetch).toHaveBeenCalledTimes(2);
	});

	it('sends nothing when it is cancelled while recording', async () => {
		const dictation = await listening();
		dictation.cancel();
		await settled();
		expect(globalThis.fetch).not.toHaveBeenCalled();
		expect(mockTrackStop).toHaveBeenCalled();
		expect(dictation).toMatchObject({ state: 'idle', canRetry: false });
	});

	it('forgets the words when it is cancelled while they are written down', async () => {
		let reply: (value: unknown) => void = () => {};
		vi.mocked(globalThis.fetch).mockReturnValue(
			new Promise<Response>((resolve) => (reply = resolve as typeof reply))
		);
		const dictation = await listening();
		dictation.onTranscript = vi.fn();
		dictation.finish();
		dictation.cancel();
		reply(answer('Too late'));
		await settled();
		expect(dictation.onTranscript).not.toHaveBeenCalled();
		expect(dictation).toMatchObject({ state: 'idle', transcript: '', canRetry: false });
	});

	it('lets go of the microphone when the permission comes after it was cancelled', async () => {
		let allow: (stream: MediaStream) => void = () => {};
		mockGetUserMedia.mockReturnValue(new Promise((resolve) => (allow = resolve)));
		const { Dictation } = await import('../lib/voice/dictation.svelte');
		const dictation = new Dictation();
		const started = dictation.start();
		expect(dictation.state).toBe('starting');
		dictation.finish();
		allow(mockStream);
		await started;
		expect(mockTrackStop).toHaveBeenCalled();
		expect(dictation.state).toBe('idle');
	});

	it('stops by itself after five minutes and keeps what was said', async () => {
		const dictation = await listening();
		await vi.advanceTimersByTimeAsync(299_000);
		expect(dictation).toMatchObject({ state: 'listening', seconds: 299 });
		await vi.advanceTimersByTimeAsync(2_000);
		expect(dictation).toMatchObject({ state: 'idle', transcript: 'Recorded words' });
	});

	it('names the format the browser really recorded in', async () => {
		MockMediaRecorder.isTypeSupported.mockImplementation((type: string) => type === 'audio/mp4');
		const dictation = await listening();
		dictation.finish();
		await settled();
		const [, request] = vi.mocked(globalThis.fetch).mock.calls[0];
		const audio = (request!.body as FormData).get('audio') as File;
		expect(audio.type).toBe('audio/mp4');
	});
});
