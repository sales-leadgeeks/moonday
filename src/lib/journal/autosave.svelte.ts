import { ApiRequestError } from '$lib/api/client';

export type SaveState = 'saved' | 'waiting' | 'saving' | 'failed';

const DELAY_MS = 900;
/** After a failure it tries again by itself, less and less often. */
const RETRY_MS = [3_000, 10_000, 30_000];

/**
 * Keeps what somebody is writing. One request at a time, always with the newest version, so a slow answer can
 * never bring back older words.
 */
export class Autosave<Version> {
	state = $state<SaveState>('saved');
	/** Why the last attempt failed, if it did. */
	failure = $state.raw<unknown>(null);

	private latest: Version | undefined;
	private running: Promise<void> | null = null;
	private timer: ReturnType<typeof setTimeout> | null = null;
	private failures = 0;

	constructor(private readonly save: (version: Version) => Promise<void>) {}

	/** There is a newer version. It is saved once the writer pauses. */
	change(version: Version): void {
		this.latest = version;
		if (this.state !== 'saving') this.state = 'waiting';
		this.schedule(DELAY_MS);
	}

	/** Saves what is not saved yet, now. Resolves whether everything is safe. */
	async flush(): Promise<boolean> {
		// What is under way may be an older version, and says nothing about the newest.
		if (this.running) await this.running;
		while (this.latest !== undefined) {
			this.cancel();
			const version = this.latest;
			this.running ??= this.run();
			await this.running;
			// Failed, and nothing has changed that would make another attempt different.
			if (this.latest === version) return false;
		}
		return true;
	}

	/** Nothing more is saved: the entry is gone, or the writer wants to leave without. */
	discard(): void {
		this.cancel();
		this.latest = undefined;
		this.state = 'saved';
	}

	private schedule(delay: number) {
		this.cancel();
		this.timer = setTimeout(() => void this.flush(), delay);
	}

	private cancel() {
		if (this.timer) clearTimeout(this.timer);
		this.timer = null;
	}

	private async run(): Promise<void> {
		const version = this.latest!;
		this.state = 'saving';
		try {
			await this.save(version);
			this.failures = 0;
			this.failure = null;
			if (this.latest === version) this.latest = undefined;
			this.state = this.latest === undefined ? 'saved' : 'waiting';
		} catch (error) {
			this.failure = error;
			this.state = 'failed';
			// What the server refuses, it will refuse again.
			const isRefused =
				error instanceof ApiRequestError && error.status >= 400 && error.status < 500;
			if (!isRefused) this.schedule(RETRY_MS[Math.min(this.failures++, RETRY_MS.length - 1)]);
		} finally {
			this.running = null;
		}
	}
}
