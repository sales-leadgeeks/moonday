import { beginningAndEnd, cards, type Support } from '$lib/safety/card';
import { connection } from '$lib/connection.svelte';
import { settingsStore } from './settings.svelte';

/**
 * The crisis rules, in the browser. They are as large as a whole page, so no page waits for them: they come once a page is
 * at rest, long before a server or a connection can be gone, or at once when there is something for them to read.
 * Whoever asked before is answered then. If they cannot be loaded at all, "Need a person right now?" is on the page all the
 * same, and what goes to the server is read there too.
 */
type Rules = typeof import('$lib/safety/crisis');

let read = $state.raw<Rules['detectCrisisSignals'] | null>(null);
let loading: Promise<void> | null = null;
let again = 0;

async function fetchRules(): Promise<Rules> {
	try {
		return await import('$lib/safety/crisis');
	} catch (error) {
		// For as long as the page lives, a browser remembers under its address that a file could not be loaded.
		const [address] = /https?:\/\/[^\s?]+\.js/.exec(String(error)) ?? [];
		if (!address) throw error;
		return (await import(/* @vite-ignore */ `${address}?again=${++again}`)) as Rules;
	}
}

/** Without `requestIdleCallback`, as in Safari, a little later will do. Gives back what takes it back. */
function whenIdle(work: () => void, timeout: number): () => void {
	if ('requestIdleCallback' in window) {
		const waiting = requestIdleCallback(work, { timeout });
		return () => cancelIdleCallback(waiting);
	}
	const waiting = setTimeout(work, timeout / 4);
	return () => clearTimeout(waiting);
}

/** Somebody has written something that nobody could read yet. */
let isAwaited = false;
/** Short enough to go unnoticed between two keys, and a little longer when a card may be waiting. */
const atOnce = () => (isAwaited ? 30 : 10);

/** Until they were used once, the rules would hold up whoever writes. Keys come first in any case. */
async function prepare(steps: Generator<void>): Promise<void> {
	for (let isDone = false; !isDone;) {
		await new Promise<void>((goOn) => (isAwaited ? setTimeout(goOn) : whenIdle(() => goOn(), 200)));
		const until = performance.now() + atOnce();
		while (!isDone && performance.now() < until) isDone = Boolean(steps.next().done);
	}
}

/** After a failure the next letter tries again. */
function load(): Promise<void> {
	if (read) return Promise.resolve();
	loading ??= fetchRules()
		.then(async ({ detectCrisisSignals, prepareRules }) => {
			await prepare(prepareRules());
			read = detectCrisisSignals;
		})
		.catch(() => {})
		.finally(() => (loading = null));
	return loading;
}

/** For the frame of all pages. */
export function loadSupportRulesWhenIdle(): () => void {
	const takeBack = whenIdle(() => void load(), 2_000);
	// Whoever wrote something while the rules could not be loaded does not have to write one letter more.
	const stop = connection.onReturn(() => void load());
	return () => {
		takeBack();
		stop();
	};
}

const inBrowser = cards((text) => {
	if (!read) {
		isAwaited = true;
		void load();
	}
	return read && read(beginningAndEnd(text));
});

/** The support card that belongs to something the user wrote or is writing, in the language of the settings. */
export const supportFor = (
	text: string | null | undefined,
	writtenAt: string | number = Date.now(),
	now = Date.now()
): Support | null => inBrowser.supportFor(text, writtenAt, settingsStore.responseLanguage, now);

/** The same for a message of a conversation; `answeredAt` as in `card.ts`. */
export const supportForMessage = (
	message: Parameters<typeof inBrowser.supportForMessage>[0],
	answeredAt?: string
): Support | null =>
	inBrowser.supportForMessage(message, settingsStore.responseLanguage, answeredAt);

/** Waits for the rules if they are still on their way. */
export async function isAboutDanger(text: string): Promise<boolean> {
	isAwaited = true;
	await load();
	return Boolean(read?.(text));
}
