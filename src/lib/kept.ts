import { browser } from '$app/environment';
import { isStillTheSamePerson } from '$lib/auth/person';

/**
 * Words that have not reached the server yet: what is being typed, and what could not be sent. They are kept
 * in this browser, in plain text, so that a closed page or a missing server loses nothing. That is all this is
 * for. Everything is removed once it is sent or thrown away, and after a week in any case; signing out and
 * deleting everything clear it too. See `docs/adr/0016-words-kept-in-the-browser.md`.
 */
export const KEPT_KEY = 'moonday_kept';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

type Entry = { value: unknown; at: number };
type Kept = Record<string, Entry>;

/**
 * What changed here and storage would not take, `null` for what was removed. It lasts as long as the page, so that at least going to
 * another one loses nothing. Only the changes, because another tab may have kept something in the meantime.
 */
let onlyHere: Record<string, Entry | null> = {};

function stored(): Kept {
	if (!browser) return {};
	try {
		const kept: unknown = JSON.parse(localStorage.getItem(KEPT_KEY) ?? '{}');
		if (!kept || typeof kept !== 'object' || Array.isArray(kept)) return {};
		const oldest = Date.now() - MAX_AGE_MS;
		return Object.fromEntries(
			Object.entries(kept as Kept).filter(([, entry]) => entry && entry.at > oldest)
		);
	} catch {
		return {};
	}
}

const read = (): Kept =>
	Object.fromEntries(
		Object.entries({ ...stored(), ...onlyHere }).filter((entry): entry is [string, Entry] =>
			Boolean(entry[1])
		)
	);

/** Whether it is there now. */
function write(changes: Record<string, Entry | null>): boolean {
	if (!browser || !isStillTheSamePerson()) return false;
	onlyHere = { ...onlyHere, ...changes };
	const kept = read();
	try {
		if (Object.keys(kept).length === 0) localStorage.removeItem(KEPT_KEY);
		else localStorage.setItem(KEPT_KEY, JSON.stringify(kept));
		onlyHere = {};
		return true;
	} catch {
		// No room, or storage is switched off.
		return false;
	}
}

/** What is being written to a conversation; without one, to whichever is open next. */
export const composerDraft = (conversationId: string | null) => `draft/${conversationId ?? 'next'}`;

/** Says whether it could be kept. */
export function keep(name: string, value: unknown): boolean {
	return write({ [name]: { value, at: Date.now() } });
}

export const recall = <T>(name: string): T | null => (read()[name]?.value as T | undefined) ?? null;

/** Everything whose name begins like this, oldest first. */
export const recallAll = <T>(prefix: string): T[] =>
	Object.entries(read())
		.filter(([name]) => name.startsWith(prefix))
		.sort(([, a], [, b]) => a.at - b.at)
		.map(([, { value }]) => value as T);

/** The names of all that begin like this, the newest first. */
export const keptNames = (prefix: string): string[] =>
	Object.entries(read())
		.filter(([name]) => name.startsWith(prefix))
		.sort(([, a], [, b]) => b.at - a.at)
		.map(([name]) => name);

/** One of them, or with `/` at the end all that begin like this. */
export function forget(name: string): void {
	const gone = Object.keys(read()).filter((known) =>
		name.endsWith('/') ? known.startsWith(name) : known === name
	);
	write(Object.fromEntries(gone.map((known) => [known, null])));
}

/** Drops what is too old. Reading does it too, but nobody may ever read it. */
export const tidyKept = (): void => void write({});
