import { afterEach, describe, expect, it, vi } from 'vitest';

/** Each import is a tab of its own; the channel between them is Node's. */
async function openTab() {
	vi.resetModules();
	return import('../lib/tabs');
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('other tabs', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('reload when asked to, and never the one that asks', async () => {
		const reload = vi.fn();
		vi.stubGlobal('window', { location: { reload } });
		const [here, there] = [await openTab(), await openTab()];
		const stopHere = here.followOtherTabs();
		here.reloadOtherTabs();
		await settle();
		expect(reload).not.toHaveBeenCalled();

		const stopThere = there.followOtherTabs();
		expect(there.isReloadingForOthers()).toBe(false);
		here.reloadOtherTabs();
		await settle();
		expect(reload).toHaveBeenCalledTimes(1);
		expect([here, there].map((tab) => tab.isReloadingForOthers())).toEqual([false, true]);

		stopThere();
		here.reloadOtherTabs();
		await settle();
		expect(reload).toHaveBeenCalledTimes(1);
		stopHere();
	});

	it('stay as they are with something unsaved, when the same person signed in again', async () => {
		const reload = vi.fn();
		vi.stubGlobal('window', { location: { reload } });
		const here = await openTab();
		const there = await openTab();
		// The same module the other tab asks.
		const { noteUnsaved } = await import('../lib/auth/leaving');
		const saved = noteUnsaved(() => true);
		const stop = there.followOtherTabs();
		here.reloadOtherTabs({ isSamePerson: true });
		await settle();
		expect(reload).not.toHaveBeenCalled();
		// Somebody else must not see it, unsaved or not.
		here.reloadOtherTabs();
		await settle();
		expect(reload).toHaveBeenCalledTimes(1);
		saved();
		here.reloadOtherTabs({ isSamePerson: true });
		await settle();
		expect(reload).toHaveBeenCalledTimes(2);
		stop();
	});
});
