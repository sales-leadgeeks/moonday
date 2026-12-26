import { leaveForGood, mayLeave } from './leaving';
import { browser } from '$app/environment';
import { apiJson, apiSend } from '$lib/api/client';
import { LOCAL_PROVIDER } from '$lib/config/provider-defaults';
import { deviceStorage } from '$lib/device-storage';
import { SETTINGS_STORAGE_KEY } from '$lib/settings/persistence';
import { SETTINGS_DIRTY_STORAGE_KEY, SYNCED_PREFERENCE_KEYS } from '$lib/settings/preferences';
import { reloadOtherTabs } from '$lib/tabs';
import { ACCOUNT_KEY } from './person';
import type { AccountRole } from '$lib/types/account';

/**
 * Signing in and out in the browser. The session itself is a cookie that scripts cannot see; this looks
 * after what else depends on who is signed in: other tabs, and what this browser remembers of a person.
 */
export type SignedInAccount = { userId: string; username: string; role: AccountRole };

/** Set when somebody signed out here on purpose, until the next person signs in. */
const SIGNED_OUT_KEY = 'moonday_signed_out';

/** Removes what belongs to a person and keeps what belongs to the device, such as theme and voice. */
export function forgetPerson(): void {
	let device: Record<string, unknown> = {};
	try {
		device = JSON.parse(deviceStorage.get(SETTINGS_STORAGE_KEY) ?? '{}') as typeof device;
	} catch {
		// Unreadable settings are not worth keeping.
	}
	for (const key of SYNCED_PREFERENCE_KEYS) delete device[key];
	// Who may read somebody's words is their own decision. That nobody else does is safe to leave: whoever signs in next, most
	// often the same person, must not send online what the one before kept on this machine without being asked.
	for (const key of ['chosenProvider', 'provider']) {
		if (device[key] !== LOCAL_PROVIDER) delete device[key];
	}
	deviceStorage.clear();
	deviceStorage.set(SETTINGS_STORAGE_KEY, JSON.stringify(device));
	// Nothing to send to the server for whoever comes next.
	deviceStorage.set(SETTINGS_DIRTY_STORAGE_KEY, '[]');
}

/**
 * For the sign-in page, where every tab ends up after signing out. Browsers tell their tabs about changes in
 * storage with a delay, so another tab may have written something down after it was cleared here.
 */
export function finishSigningOut(): void {
	if (!deviceStorage.get(SIGNED_OUT_KEY)) return;
	forgetPerson();
	deviceStorage.set(SIGNED_OUT_KEY, 'true');
}

/**
 * Resolves once this browser is signed in; the caller then loads the next page afresh. Somebody whose
 * password was chosen by the owner has to choose their own first.
 */
export async function signIn(
	username: string,
	password: string
): Promise<{ mustChangePassword: boolean }> {
	const { account, mustChangePassword } = await apiJson<{
		account: SignedInAccount;
		mustChangePassword: boolean;
	}>('/api/session', {
		method: 'POST',
		body: { username, password }
	});
	const previous = deviceStorage.get(ACCOUNT_KEY);
	// Before accounts there was only the owner, so settings without a name on them are theirs.
	const isSamePerson = previous ? previous === account.userId : account.role === 'owner';
	if (!isSamePerson) forgetPerson();
	deviceStorage.set(ACCOUNT_KEY, account.userId);
	deviceStorage.remove(SIGNED_OUT_KEY);
	reloadOtherTabs({ isSamePerson });
	return { mustChangePassword };
}

export function changePassword(current: string, next: string): Promise<void> {
	return apiSend('/api/account/password', { method: 'PUT', body: { current, next } });
}

/** Signs out here, or everywhere. The page is left only once the server has confirmed. */
export async function signOut({ everywhere = false } = {}): Promise<void> {
	if (!(await mayLeave({ forgets: true }))) return;
	await apiSend('/api/session', { method: 'DELETE', body: { everywhere } });
	forgetPerson();
	deviceStorage.set(SIGNED_OUT_KEY, 'true');
	reloadOtherTabs();
	leaveForGood();
	if (browser) window.location.assign('/login');
}
