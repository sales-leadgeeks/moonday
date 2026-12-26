/**
 * What has to be safe before the page goes for good. Whoever has unsaved words saves them or asks, and says whether it may go on;
 * `'anyway'` when somebody was asked and goes all the same, so that they are asked only once.
 */
type Answer = boolean | 'anyway';
type Leaving = {
	/** What this browser keeps is cleared as well, as when somebody signs out. */ forgets: boolean;
};
type Ask = (leaving: Leaving) => Promise<Answer>;
const asks: Ask[] = [];
/** The frame of all pages. It speaks for words that no form on this page knows of, and only if nobody was asked yet. */
let askAtLast: Ask | null = null;
let hasLeft = false;

/** For as long as a component lives. Gives back what takes it back. */
export function beforeLeaving(ask: Ask): () => void {
	asks.push(ask);
	return () => void asks.splice(asks.indexOf(ask), 1);
}
export function beforeLeavingAtLast(ask: Ask): () => void {
	askAtLast = ask;
	return () => void (askAtLast = null);
}

export async function mayLeave(leaving: Leaving): Promise<boolean> {
	let isAgreed = false;
	for (const ask of [...asks]) {
		const answer = await ask(leaving);
		if (!answer) return false;
		if (answer === 'anyway') isAgreed = true;
	}
	return isAgreed || !askAtLast || Boolean(await askAtLast(leaving));
}

/** Words that are nowhere but on this page, or in a store while another page is shown. */
const checks = new Set<() => boolean>();
export const hasUnsaved = () => [...checks].some((isUnsaved) => isUnsaved());
export function noteUnsaved(isUnsaved: () => boolean): () => void {
	checks.add(isUnsaved);
	return () => void checks.delete(isUnsaved);
}

/** For a store, where no form can ask. The browser asks for itself. */
export function askBeforeClosing(isUnsaved: () => boolean): void {
	if (typeof window === 'undefined') return;
	noteUnsaved(isUnsaved);
	window.addEventListener('beforeunload', (event) => {
		if (!hasLeft && isUnsaved()) event.preventDefault();
	});
}

/** The page goes for good. Nobody is asked a second time. */
export const leaveForGood = () => void (hasLeft = true);
export const isLeavingForGood = () => hasLeft;
