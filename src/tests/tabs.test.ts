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
});
