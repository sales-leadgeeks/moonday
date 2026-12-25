/** Until a page that was gone back to has loaded what it shows. */
const SETTLES_WITHIN_MS = 2_000;

/**
 * Goes back to where somebody was on a page. What the page shows arrives in parts and moves everything below it, so the
 * place is held until it is there, or until somebody scrolls or presses something themselves.
 */
export function scrollBackTo(frame: HTMLElement, top: number): void {
	const goThere = () => frame.scrollTo({ top, behavior: 'instant' });
	goThere();
	// At the top nothing can push it down, and a page may have something to show further below.
	if (top === 0) return;
	const growing = new ResizeObserver(goThere);
	for (const child of frame.children) growing.observe(child);
	const taken = new AbortController();
	const stop = () => {
		growing.disconnect();
		taken.abort();
	};
	for (const name of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
		window.addEventListener(name, stop, { passive: true, signal: taken.signal });
	}
	setTimeout(stop, SETTLES_WITHIN_MS);
}
