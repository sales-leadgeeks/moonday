/**
 * Other open tabs keep what they have loaded. When all of it may be wrong, because somebody else signed in
 * or the data was deleted or replaced, they load everything again from the server.
 */
const CHANNEL = 'moonday-tabs';
/** A message also reaches the page it comes from, which has nothing to catch up on. */
const THIS_TAB = String(Math.random());

/** Call this last: a tab that reloads reads the browser's storage as it is at that moment. */
export function reloadOtherTabs(): void {
	if (typeof BroadcastChannel === 'undefined') return;
	const channel = new BroadcastChannel(CHANNEL);
	channel.postMessage(THIS_TAB);
	channel.close();
}

let reloadsForOthers = false;
/** Whether this page is on its way out because another tab asked for it. That tab may just have deleted what is on it. */
export const isReloadingForOthers = (): boolean => reloadsForOthers;

/** Lets this tab follow the others. Returns a function that stops it. */
export function followOtherTabs(): () => void {
	if (typeof BroadcastChannel === 'undefined') return () => {};
	const channel = new BroadcastChannel(CHANNEL);
	channel.onmessage = ({ data }: MessageEvent<unknown>) => {
		if (data === THIS_TAB) return;
		reloadsForOthers = true;
		window.location.reload();
	};
	return () => channel.close();
}
