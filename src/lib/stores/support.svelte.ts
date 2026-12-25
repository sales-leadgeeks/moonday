import type { Support } from '$lib/safety/support';
import { SHOWN_FOR_MS } from '$lib/safety/categories';
import { settingsStore } from './settings.svelte';

/**
 * The crisis rules, in the browser. They are as large as a whole page, so no page waits for them: they come once a page is
 * at rest, long before a server or a connection can be gone, or at once when there is something for them to read.
 * Whoever asked before is answered then. If they cannot be loaded at all, "Need a person right now?" is on the page all the
 * same, and what goes to the server is read there too.
 */
type Rules = typeof import('$lib/safety/support');

let rules = $state.raw<Rules | null>(null);
let loading = false;

/** After a failure the next letter tries again. */
function load(): void {
	if (rules || loading) return;
	loading = true;
	void import('$lib/safety/support')
		.then(
			(module) => (rules = module),
			() => {}
		)
		.finally(() => (loading = false));
}

/** For the frame of all pages. Gives back what takes it back. */
export function loadSupportRulesWhenIdle(): () => void {
	if ('requestIdleCallback' in window) {
		const waiting = requestIdleCallback(load, { timeout: 2_000 });
		return () => cancelIdleCallback(waiting);
	}
	const waiting = setTimeout(load, 500);
	return () => clearTimeout(waiting);
}

function rulesFor(text: string | null | undefined, at: string | number, now: number): Rules | null {
	if (!text?.trim() || now - new Date(at).getTime() > SHOWN_FOR_MS) return null;
	if (!rules) load();
	return rules;
}

/** The support card that belongs to something the user wrote or is writing, in the language of the settings. */
export function supportFor(
	text: string | null | undefined,
	writtenAt: string | number = Date.now(),
	now = Date.now()
): Support | null {
	return (
		rulesFor(text, writtenAt, now)?.supportFor(
			text,
			writtenAt,
			settingsStore.responseLanguage,
			now
		) ?? null
	);
}

/** The same for a message of a conversation. `answeredAt`: see `supportForMessage` in `$lib/safety/support`. */
export function supportForMessage(
	message: Parameters<Rules['supportForMessage']>[0],
	answeredAt?: string
): Support | null {
	const latest = [message.createdAt, answeredAt ?? ''].toSorted().at(-1)!;
	return (
		rulesFor(message.content, latest, Date.now())?.supportForMessage(
			message,
			settingsStore.responseLanguage,
			answeredAt
		) ?? null
	);
}
