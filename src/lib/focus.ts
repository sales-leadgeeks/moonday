import { tick } from 'svelte';

/**
 * Gives the focus to the first of these that is there and may have it, but only when it got lost: what had it has
 * just left the page. Without this a keyboard or a screen reader starts again at the top. Behind an open drawer
 * nothing can be reached, so it stays in there.
 */
export async function catchFocus(...selectors: string[]): Promise<void> {
	await tick();
	const isLost = () => !document.activeElement || document.activeElement === document.body;
	const drawer = [...document.querySelectorAll('dialog[open]')].at(-1);
	for (const selector of [...selectors, 'button:not(:disabled), a[href]']) {
		if (!isLost()) return;
		(drawer ?? document).querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
	}
}
