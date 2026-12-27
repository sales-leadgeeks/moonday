/**
 * Keeps the place of whoever uses a keyboard or a screen reader. A button that is gone after it was pressed, or that is
 * disabled while it works, drops the focus, and the next key starts at the top of the page. `catchFocus` names a better
 * place where there is one; this is for everywhere else.
 */

/** Long enough for `catchFocus` and for a dialog to take the focus themselves. */
const PATIENCE_MS = 60;
/** How long a button may be busy before its place is given up. */
const BUSY_MS = 15_000;
const HOLDS_FOCUS = '[tabindex], dialog';

const isLost = () => !document.activeElement || document.activeElement === document.body;
const isDisabled = (element: Element) => element.matches(':disabled');

/** Starts watching; returns how to stop. */
export function keepFocus(): () => void {
	/** What had the focus, what is around it, and since when it was taken away. */
	let last: { element: HTMLElement; around: HTMLElement[]; since: number } | null = null;
	let usesPointer = false;
	let timer: ReturnType<typeof setTimeout> | undefined;

	function remember({ target }: FocusEvent) {
		if (!(target instanceof HTMLElement)) return;
		const around: HTMLElement[] = [];
		for (let parent = target.parentElement; parent; parent = parent.parentElement) {
			if (parent.matches(HOLDS_FOCUS)) around.push(parent);
		}
		last = { element: target, around, since: 0 };
	}

	function bringBack() {
		timer = undefined;
		if (!last || usesPointer || !isLost()) return;
		const { element, around } = last;
		if (element.isConnected) {
			if (!isDisabled(element)) {
				const wasBusy = last.since > 0;
				last = null;
				// Otherwise somebody has left it on purpose. With the focus it is remembered again, for the next time.
				if (wasBusy) element.focus({ preventScroll: true });
				return;
			}
			if (Date.now() - last.since < BUSY_MS) return;
		}
		last = null;
		const place = around.find((parent) => parent.isConnected && parent.getClientRects().length > 0);
		(place ?? document.querySelector<HTMLElement>('#content'))?.focus({ preventScroll: true });
	}

	const observer = new MutationObserver(() => {
		if (!last || usesPointer || !isLost()) return;
		const { element } = last;
		// It may be back before anybody looks again.
		if (!element.isConnected || isDisabled(element)) last.since ||= Date.now();
		timer ??= setTimeout(bringBack, PATIENCE_MS);
	});
	const withPointer = () => (usesPointer = true);
	const withKeys = () => (usesPointer = false);
	/** A screen reader presses a button without a key and without a pointer. */
	const pressed = ({ detail }: MouseEvent) => {
		if (detail === 0) usesPointer = false;
	};

	observer.observe(document.body, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ['disabled']
	});
	document.addEventListener('focusin', remember);
	document.addEventListener('pointerdown', withPointer, true);
	document.addEventListener('keydown', withKeys, true);
	document.addEventListener('click', pressed, true);
	return () => {
		clearTimeout(timer);
		observer.disconnect();
		document.removeEventListener('focusin', remember);
		document.removeEventListener('pointerdown', withPointer, true);
		document.removeEventListener('keydown', withKeys, true);
		document.removeEventListener('click', pressed, true);
	};
}
