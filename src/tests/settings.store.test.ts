import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: true }));

/**
 * Settings store server sync (P7.4): localStorage is a cache, the server wins per
 * key, only keys touched on this device are pushed, and failed writes are replayed.
 */

const storage = new Map<string, string>();
globalThis.localStorage = {
	getItem: (key: string) => (storage.has(key) ? storage.get(key)! : null),
	setItem: (key: string, value: string) => void storage.set(key, String(value)),
	removeItem: (key: string) => void storage.delete(key),
	clear: () => storage.clear(),
	key: (index: number) => [...storage.keys()][index] ?? null,
	get length() {
		return storage.size;
	}
} as Storage;

const reload = vi.fn();
/** What the page does when another tab changes what is stored. */
let inAnotherTab: (change: { key: string | null; newValue: string | null }) => void = () => {};
Object.defineProperty(globalThis, 'window', {
	configurable: true,
	value: {
		location: { reload },
		addEventListener: (_: 'storage', listener: typeof inAnotherTab) => (inAnotherTab = listener)
	}
});
const page = { cookie: '' };
Object.defineProperty(globalThis, 'document', { configurable: true, value: page });

type Call = { url: string; method: string; body: unknown };
type Handler = (call: Call, init: RequestInit | undefined) => Promise<Response> | Response;

let calls: Call[] = [];
let handler: Handler;

function jsonResponse(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json' }
	});
}

/** GET answers `server`; PATCH succeeds (and updates `server`) unless `patchFails`. */
function serverHandler(server: Record<string, unknown>, options: { patchFails?: boolean } = {}) {
	return (call: Call) => {
		if (call.url === '/api/settings' && call.method === 'GET') {
			return jsonResponse({ preferences: { ...server } });
		}
		if (call.url === '/api/settings' && call.method === 'PATCH') {
			if (options.patchFails) throw new TypeError('Failed to fetch');
			Object.assign(server, call.body as object);
			return jsonResponse({ preferences: { ...server } });
		}
		if (call.method === 'DELETE') return new Response(null, { status: 204 });
		return jsonResponse({});
	};
}

const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
	const call: Call = {
		url: String(input),
		method: init?.method ?? 'GET',
		body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined
	};
	calls.push(call);
	return handler(call, init);
});
globalThis.fetch = fetchMock as unknown as typeof fetch;

const patches = () => calls.filter((call) => call.method === 'PATCH').map((call) => call.body);
const stored = (key: string) => {
	const raw = storage.get(key);
	return raw === undefined ? undefined : JSON.parse(raw);
};

async function flush() {
	for (let i = 0; i < 20; i += 1) await Promise.resolve();
}

type SettingsModule = typeof import('../lib/stores/settings.svelte');
let SettingsStore: SettingsModule['SettingsStore'];

beforeAll(async () => {
	handler = serverHandler({});
	// The module also constructs the app-wide singleton, which syncs once here.
	({ SettingsStore } = await import('../lib/stores/settings.svelte'));
	await flush();
});

beforeEach(() => {
	storage.clear();
	calls = [];
	reload.mockClear();
	vi.useFakeTimers();
	vi.spyOn(console, 'warn').mockImplementation(() => {});
	vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

async function createStore() {
	const store = new SettingsStore();
	await store.initialSync;
	await flush();
	return store;
}

describe('SettingsStore server sync', () => {
	it('server value overrides local on load', async () => {
		storage.set('moonday_settings', JSON.stringify({ proactiveCheckInTime: 'evening' }));
		storage.set('moonday_settings_dirty', '[]');
		handler = serverHandler({ proactiveCheckInTime: 'afternoon', onboardingCompleted: true });

		const store = await createStore();
		expect(store.proactiveCheckInTime).toBe('afternoon');
		expect(store.onboardingCompleted).toBe(true);
		expect(store.ready).toBe(true);
		expect(store.preferencesSyncState).toBe('synced');
		expect(patches()).toEqual([]);
	});

	it('missing dirty key is seeded from non-default local values and pushed once', async () => {
		storage.set('moonday_settings', JSON.stringify({ proactiveCheckInTime: 'evening' }));
		handler = serverHandler({});

		await createStore();
		expect(patches()).toEqual([{ proactiveCheckInTime: 'evening' }]);
		// The server has it now, so it is no longer this browser's to bring back.
		expect(stored('moonday_settings_dirty')).toEqual([]);

		calls = [];
		handler = serverHandler({});
		await createStore();
		expect(patches()).toEqual([]);
	});

	it('does not bring back what was deleted on another device', async () => {
		const server: Record<string, unknown> = {};
		handler = serverHandler(server);
		const phone = await createStore();
		phone.setLocalEmergencyNumber('112');
		phone.setOnboardingCompleted(true);
		await vi.advanceTimersByTimeAsync(300);
		await flush();
		expect(server.localEmergencyNumber).toBe('112');

		// Deleted on the PC. Then the phone, which has kept both, is opened again.
		storage.set(
			'moonday_settings',
			JSON.stringify({ localEmergencyNumber: '112', onboardingCompleted: true })
		);
		calls = [];
		const empty: Record<string, unknown> = {};
		handler = serverHandler(empty);
		const again = await createStore();
		expect(patches()).toEqual([]);
		expect(empty).toEqual({});
		expect(again.localEmergencyNumber).toBe('');
		expect(again.onboardingCompleted).toBe(true);
	});

	it('key edited while the initial GET is in flight is pending and wins over the stale response', async () => {
		storage.set('moonday_settings_dirty', '[]');
		let resolveGet!: (response: Response) => void;
		const server: Record<string, unknown> = {};
		const settled = serverHandler(server);
		handler = (call) =>
			call.method === 'GET'
				? new Promise<Response>((resolve) => (resolveGet = resolve))
				: settled(call);

		const store = new SettingsStore();
		await flush();
		store.setProactiveCheckInTime('evening');
		expect(stored('moonday_settings_pending_sync')).toEqual({ proactiveCheckInTime: 'evening' });

		resolveGet(jsonResponse({ preferences: { proactiveCheckInTime: 'morning' } }));
		await store.initialSync;
		await flush();
		await vi.runAllTimersAsync();

		expect(store.proactiveCheckInTime).toBe('evening');
		expect(patches()).toEqual([{ proactiveCheckInTime: 'evening' }]);
		expect(stored('moonday_settings_pending_sync')).toEqual({});
	});

	it('clearAllData cancels the pending debounce before DELETE', async () => {
		storage.set('moonday_settings_dirty', '[]');
		handler = serverHandler({});
		const store = await createStore();
		calls = [];

		store.setProactiveCheckInTime('evening');
		await store.clearAllData();
		await vi.advanceTimersByTimeAsync(1000);
		await flush();

		expect(patches()).toEqual([]);
		expect(calls.map((call) => `${call.method} ${call.url}`)).toEqual(['DELETE /api/data']);
	});

	it('initial GET that never resolves times out and sets ready', async () => {
		storage.set(
			'moonday_settings',
			JSON.stringify({ localEmergencyNumber: '112', onboardingCompleted: true })
		);
		storage.set('moonday_settings_dirty', '[]');
		// AbortSignal.timeout runs on a real timer; route it through the faked setTimeout.
		vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms: number) => {
			const controller = new AbortController();
			setTimeout(() => controller.abort(new DOMException('timed out', 'AbortError')), ms);
			return controller.signal;
		});
		let receivedSignal: AbortSignal | undefined;
		handler = (_call, init) =>
			new Promise<Response>((_resolve, reject) => {
				receivedSignal = init?.signal ?? undefined;
				receivedSignal?.addEventListener('abort', () =>
					reject(new DOMException('The operation was aborted.', 'AbortError'))
				);
			});

		const store = new SettingsStore();
		await flush();
		expect(receivedSignal).toBeDefined();
		expect(store.ready).toBe(false);

		await vi.advanceTimersByTimeAsync(5000);
		await store.initialSync;

		expect(AbortSignal.timeout).toHaveBeenCalledWith(5000);
		expect(store.ready).toBe(true);
		expect(store.preferencesSyncState).toBe('error');
		expect(store.localEmergencyNumber).toBe('112');
		expect(store.onboardingCompleted).toBe(true);
	});

	it('defaults are never pushed when nothing is dirty', async () => {
		handler = serverHandler({});
		const store = await createStore();
		await vi.runAllTimersAsync();

		expect(stored('moonday_settings_dirty')).toEqual([]);
		expect(patches()).toEqual([]);
		expect(store.ready).toBe(true);
		expect(store.onboardingCompleted).toBe(false);
	});

	it('dirty local key absent on server is pushed', async () => {
		storage.set(
			'moonday_settings',
			JSON.stringify({ proactiveCheckInFrequency: 'weekdays', proactiveCheckInTime: 'evening' })
		);
		storage.set('moonday_settings_dirty', JSON.stringify(['proactiveCheckInFrequency']));
		handler = serverHandler({});

		const store = await createStore();
		expect(patches()).toEqual([{ proactiveCheckInFrequency: 'weekdays' }]);
		// The server had this one, and it was deleted there.
		expect(store.proactiveCheckInTime).toBe('morning');

		// A setter adds its key to dirty and sends one debounced PATCH. Once the server has it, it is dirty no more.
		calls = [];
		store.setLocalEmergencyNumber(' 112 ');
		store.setLocalEmergencyNumber(' 113 ');
		store.toggleProactiveCheckIns();
		expect(patches()).toEqual([]);
		expect(stored('moonday_settings_dirty')).toEqual([
			'localEmergencyNumber',
			'proactiveCheckInsEnabled'
		]);
		await vi.advanceTimersByTimeAsync(300);
		await flush();
		expect(patches()).toEqual([{ localEmergencyNumber: '113', proactiveCheckInsEnabled: false }]);
		expect(stored('moonday_settings_dirty')).toEqual([]);
	});

	it('two devices: B with defaults does not overwrite A emergency number', async () => {
		const server: Record<string, unknown> = {};

		// Device A: the user sets the number.
		storage.set('moonday_settings_dirty', '[]');
		handler = serverHandler(server);
		const deviceA = await createStore();
		deviceA.setLocalEmergencyNumber('112');
		await vi.advanceTimersByTimeAsync(300);
		await flush();
		expect(server).toEqual({ localEmergencyNumber: '112' });

		// Device B: empty storage, fresh defaults.
		storage.clear();
		calls = [];
		const deviceB = await createStore();
		await vi.runAllTimersAsync();
		expect(deviceB.localEmergencyNumber).toBe('112');
		expect(patches()).toEqual([]);
		expect(server).toEqual({ localEmergencyNumber: '112' });
	});

	it('failed PATCH is stored in pending and retried first on next load, winning over the server', async () => {
		storage.set('moonday_settings_dirty', '[]');
		const server: Record<string, unknown> = {};
		handler = serverHandler(server, { patchFails: true });
		const first = await createStore();
		first.setProactiveCheckInTime('evening');
		await vi.advanceTimersByTimeAsync(300);
		await flush();
		expect(stored('moonday_settings_pending_sync')).toEqual({ proactiveCheckInTime: 'evening' });
		expect(first.preferencesSyncState).toBe('error');

		// Another device has since written a different value.
		server.proactiveCheckInTime = 'afternoon';
		handler = serverHandler(server);
		calls = [];
		const second = await createStore();
		expect(second.proactiveCheckInTime).toBe('evening');
		expect(patches()).toEqual([{ proactiveCheckInTime: 'evening' }]);
		expect(stored('moonday_settings_pending_sync')).toEqual({});
		expect(server.proactiveCheckInTime).toBe('evening');
	});

	it('pending is kept when the retry fails', async () => {
		storage.set('moonday_settings_dirty', '[]');
		storage.set('moonday_settings_pending_sync', JSON.stringify({ localEmergencyNumber: '999' }));
		handler = serverHandler({ localEmergencyNumber: '112' }, { patchFails: true });

		const store = await createStore();
		expect(store.localEmergencyNumber).toBe('999');
		expect(patches()).toEqual([{ localEmergencyNumber: '999' }]);
		expect(stored('moonday_settings_pending_sync')).toEqual({ localEmergencyNumber: '999' });
		expect(store.preferencesSyncState).toBe('error');
		expect(store.ready).toBe(true);
	});

	it('failed initial fetch keeps local values and sets ready', async () => {
		storage.set(
			'moonday_settings',
			JSON.stringify({ proactiveCheckInFrequency: 'weekdays', onboardingCompleted: true })
		);
		storage.set('moonday_settings_dirty', '[]');
		handler = () => {
			throw new TypeError('Failed to fetch');
		};

		const store = await createStore();
		expect(store.ready).toBe(true);
		expect(store.preferencesSyncState).toBe('error');
		expect(store.proactiveCheckInFrequency).toBe('weekdays');
		expect(store.onboardingCompleted).toBe(true);

		// A 500 is a failure too.
		handler = () => jsonResponse({ error: 'boom' }, 500);
		const second = await createStore();
		expect(second.ready).toBe(true);
		expect(second.preferencesSyncState).toBe('error');
		expect(second.onboardingCompleted).toBe(true);
	});

	it('clearAllData deletes everything on the server before clearing localStorage', async () => {
		storage.set('moonday_settings', JSON.stringify({ theme: 'light' }));
		storage.set('moonday_settings_dirty', '[]');
		handler = serverHandler({});
		const store = await createStore();
		calls = [];

		const order: string[] = [];
		handler = (call) => {
			order.push(`${call.method} ${call.url} (storage ${storage.size > 0 ? 'present' : 'empty'})`);
			return new Response(null, { status: 204 });
		};
		await store.clearAllData();
		order.push(`cleared (storage ${storage.size > 0 ? 'present' : 'empty'})`);

		expect(order).toEqual(['DELETE /api/data (storage present)', 'cleared (storage empty)']);
		expect(reload).toHaveBeenCalledTimes(1);
		expect(page.cookie).toMatch(/^moonday_language=;.*max-age=0/);
	});

	it('does not write deleted preferences back after the profile was deleted', async () => {
		storage.set('moonday_settings_dirty', '[]');
		handler = serverHandler({ localEmergencyNumber: '112', onboardingCompleted: true });
		const store = await createStore();
		store.setProactiveCheckInTime('evening');
		await vi.runAllTimersAsync();
		await flush();
		calls = [];

		handler = serverHandler({});
		await store.reloadPreferences();
		await vi.runAllTimersAsync();
		await flush();

		expect(patches()).toEqual([]);
		expect(store.localEmergencyNumber).toBe('');
		expect(store.proactiveCheckInTime).toBe('morning');
		expect(store.onboardingCompleted).toBe(true);
	});

	it('clearAllData keeps the browser as it is when the server did not confirm', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		storage.set('moonday_settings', JSON.stringify({ theme: 'light' }));
		storage.set('moonday_settings_dirty', '[]');
		handler = serverHandler({});
		const store = await createStore();
		handler = () => jsonResponse({ error: { code: 'DELETE_FAILED', message: 'No.' } }, 500);
		expect(await store.clearAllData()).toBe(false);
		expect(storage.has('moonday_settings')).toBe(true);
		expect(reload).not.toHaveBeenCalled();
	});

	it('writes nothing for the next person once somebody has signed out', async () => {
		storage.set('moonday_account', 'mira');
		vi.resetModules();
		handler = serverHandler({});
		const fresh = await import('../lib/stores/settings.svelte');
		const store = new fresh.SettingsStore();
		store.setProactiveCheckInTime('evening');
		expect(stored('moonday_settings_dirty')).toEqual(['proactiveCheckInTime']);

		// Another tab signs out; this page lives on until it has reloaded.
		storage.clear();
		store.setProactiveCheckInTime('morning');
		await vi.runAllTimersAsync();
		await flush();
		expect([...storage]).toEqual([]);
	});

	it('keeps a change that was made right before the page was left', async () => {
		const server = { localEmergencyNumber: '112' };
		handler = serverHandler(server);
		(await createStore()).setLocalEmergencyNumber('119');
		// Gone before anything was sent. The next page asks the server, which still has the old number.
		const next = await createStore();
		await flush();
		expect(next.localEmergencyNumber).toBe('119');
		expect(server.localEmergencyNumber).toBe('119');
		expect(stored('moonday_settings_pending_sync')).toEqual({});
	});

	it('takes over what was changed in another tab, so that nothing here writes the old values back', async () => {
		handler = serverHandler({});
		const store = await createStore();
		inAnotherTab({
			key: 'moonday_settings',
			newValue: JSON.stringify({ chosenProvider: 'ollama', theme: 'light' })
		});
		expect(store.chosenProvider).toBe('ollama');
		expect(store.theme).toBe('light');
		// Signing out there clears everything, and that is not a choice of settings.
		inAnotherTab({ key: 'moonday_settings', newValue: null });
		expect(store.chosenProvider).toBe('ollama');
	});

	it('does not replace a local model that is gone with whoever is there', async () => {
		storage.set('moonday_settings', JSON.stringify({ chosenProvider: 'ollama' }));
		handler = serverHandler({});
		const store = await createStore();
		const groq = { name: 'groq', label: 'Groq', model: 'a-model', searchesWeb: true } as const;
		store.offer = {
			localOnly: false,
			usual: 'groq',
			deeper: 'groq',
			providers: [groq],
			dictation: true
		};
		expect(store.isLocalModelGone).toBe(true);
		// Nobody answers, so nobody reads along either.
		expect(store.helpersOf(store.answering?.name)).toEqual([]);
		// Neither may a recording go there, nor a voice be made online.
		expect(store.staysHere).toBe(true);
		expect(store.canDictate).toBe(false);
		expect(store.choice).toBe('ollama');
		expect(store.answering).toBeUndefined();
		// Any other choice that is gone is left to the server.
		store.setProvider('claude');
		expect(store.choice).toBeUndefined();
		expect(store.answering?.name).toBe('groq');
	});

	it('knows that a conversation from another device belongs to the local model', async () => {
		handler = serverHandler({});
		const store = await createStore();
		const service = <Name extends string>(name: Name) =>
			({ name, label: name, model: 'a-model', searchesWeb: false }) as const;
		const providers = [service('groq'), service('claude'), service('ollama')];
		store.offer = {
			localOnly: false,
			usual: 'groq',
			deeper: 'claude',
			providers,
			dictation: true
		};
		expect(store.answering?.name).toBe('groq');
		expect(store.canDictate).toBe(true);
		// Whoever sends a message is told about everybody who gets it.
		expect(store.helpersOf('groq').map(({ name }) => name)).toEqual(['claude']);
		expect(store.helpersOf('ollama')).toEqual([]);

		store.openConversation = { id: 'a-conversation', isKeptLocal: true };
		expect(store.answering?.name).toBe('ollama');
		expect(store.usually?.name).toBe('groq');
		// No recording leaves, and no voice is made online.
		expect(store.canDictate).toBe(false);
		expect(store.staysHere).toBe(true);
		// Nobody chose in this browser. The server is told all the same, in case the conversation is gone when the message arrives.
		expect(store.choice).toBeUndefined();
		expect(store.meantFor).toBe('ollama');

		store.offer = { ...store.offer, providers: providers.slice(0, 2) };
		expect(store.isLocalModelGone).toBe(true);
		expect(store.answering).toBeUndefined();

		// In the settings it is about what comes next.
		store.setProvider('claude');
		expect(store.usually?.name).toBe('claude');
		expect(store.meantFor).toBe('ollama');
		store.setProvider('groq', true);
		expect(store.answering?.name).toBe('groq');
		expect(store.canDictate).toBe(true);
		expect(store.isChosenHere).toBe(true);

		// That was for this conversation. The next one that belongs to the local model stays with it, whoever was chosen before.
		store.offer = { ...store.offer, providers };
		store.openConversation = { id: 'another', isKeptLocal: true };
		expect([store.meantFor, store.answering?.name]).toEqual(['ollama', 'ollama']);
		expect(store.canDictate).toBe(false);
		store.openConversation = { id: 'an-ordinary-one', isKeptLocal: false };
		expect(store.meantFor).toBe('groq');
		// A message may be on its way to one that is not open any more.
		const elsewhere = store.whoAnswersIn({ id: 'another', isKeptLocal: true });
		expect(elsewhere).toEqual({ provider: 'ollama', isChosenHere: false });
	});
});
