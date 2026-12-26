/**
 * What has to be safe before a session ends: afterwards nothing can be saved any more, and what this browser kept is
 * cleared. Whoever has unsaved words saves them or asks, and says whether it may go on.
 */
type Ask = () => Promise<boolean>;
const asks: Ask[] = [];
let hasLeft = false;

/** For as long as a component lives. Gives back what takes it back. */
export function beforeSigningOut(ask: Ask): () => void {
	asks.push(ask);
	return () => void asks.splice(asks.indexOf(ask), 1);
}

export async function maySignOut(): Promise<boolean> {
	for (const ask of [...asks]) if (!(await ask())) return false;
	return true;
}

/** For words that wait in a store while another page is shown, where no form can ask. The browser asks for itself. */
export function askBeforeClosing(isUnsaved: () => boolean): void {
	if (typeof window === 'undefined') return;
	window.addEventListener('beforeunload', (event) => {
		if (!hasLeft && isUnsaved()) event.preventDefault();
	});
}

/** The page goes for good. Nobody is asked a second time. */
export const leaveForGood = () => void (hasLeft = true);
export const isLeavingForGood = () => hasLeft;
