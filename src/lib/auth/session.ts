import { browser } from '$app/environment';
import { apiJson, apiSend } from '$lib/api/client';
import { SETTINGS_STORAGE_KEY } from '$lib/settings/persistence';
import { SETTINGS_DIRTY_STORAGE_KEY, SYNCED_PREFERENCE_KEYS } from '$lib/settings/preferences';
import type { AccountRole } from '$lib/types/account';

/**
 * Signing in and out in the browser. The session itself is a cookie that scripts cannot see; this looks
 * after what else depends on who is signed in: other tabs, and what this browser remembers of a person.
 */
const CHANNEL = 'moonday-session';
/** Whose data this browser last showed. An ID, never a name. */
const ACCOUNT_KEY = 'moonday_account';

export type SignedInAccount = { userId: string; username: string; role: AccountRole };

/** Every other tab still shows the person from before, so it starts over. */
function tellOtherTabs() {
	if (typeof BroadcastChannel === 'undefined') return;
	const channel = new BroadcastChannel(CHANNEL);
	channel.postMessage('changed');
	channel.close();
}

/** Reloads this tab when somebody signs in or out in another one. Returns a function that stops it. */
export function followOtherTabs(): () => void {
	if (typeof BroadcastChannel === 'undefined') return () => {};
	const channel = new BroadcastChannel(CHANNEL);
	channel.onmessage = () => window.location.reload();
	return () => channel.close();
}

/** Removes what belongs to a person and keeps what belongs to the device, such as theme and voice. */
export function forgetPerson(): void {
	let device: Record<string, unknown> = {};
	try {
		device = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) ?? '{}') as typeof device;
	} catch {
		// Unreadable settings are not worth keeping.
	}
	for (const key of SYNCED_PREFERENCE_KEYS) delete device[key];
	localStorage.clear();
	sessionStorage.clear();
	localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(device));
	// Nothing to send to the server for whoever comes next.
	localStorage.setItem(SETTINGS_DIRTY_STORAGE_KEY, '[]');
}

/** Resolves once this browser is signed in; the caller then loads the next page afresh. */
export async function signIn(username: string, password: string): Promise<void> {
	const { account } = await apiJson<{ account: SignedInAccount }>('/api/session', {
		method: 'POST',
		body: { username, password }
	});
	const previous = localStorage.getItem(ACCOUNT_KEY);
	// Before accounts there was only the owner, so settings without a name on them are theirs.
	const isSamePerson = previous ? previous === account.userId : account.role === 'owner';
	if (!isSamePerson) forgetPerson();
	localStorage.setItem(ACCOUNT_KEY, account.userId);
	tellOtherTabs();
}

/** Signs out here, or everywhere. The page is left only once the server has confirmed. */
export async function signOut({ everywhere = false } = {}): Promise<void> {
	await apiSend('/api/session', { method: 'DELETE', body: { everywhere } });
	forgetPerson();
	tellOtherTabs();
	if (browser) window.location.assign('/login');
}
