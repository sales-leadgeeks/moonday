import { tick } from 'svelte';

/**
 * Gives the focus to the first of these that is there, but only when it got lost: what had it has just left the
 * page. Without this a keyboard or a screen reader starts again at the top.
 */
export async function catchFocus(...selectors: string[]): Promise<void> {
	await tick();
	const { activeElement } = document;
	if (activeElement && activeElement !== document.body) return;
	for (const selector of selectors) {
		const target = document.querySelector<HTMLElement>(selector);
		if (!target) continue;
		target.focus({ preventScroll: true });
		return;
	}
}
