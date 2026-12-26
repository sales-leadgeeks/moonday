import { SvelteMap } from 'svelte/reactivity';
import { MOST_LETTERS, type Support } from '$lib/safety/card';
import { isAboutDanger, supportFor } from '$lib/stores/support.svelte';

/**
 * `supportFor` reads the beginning and the end of a long text, because it is asked with every letter. A journal entry can be
 * longer. What stands between is read here piece by piece, each once, while nobody waits.
 */
const read = new SvelteMap<string, Support | null>();
/** Those on their way as well. Nobody shows them, so nothing has to follow them. */
const asked: Record<string, true> = {};
let queue: Promise<void> = Promise.resolve();

/** So that a key pressed meanwhile comes first. */
const pause = () => new Promise((resolve) => setTimeout(resolve, 50));

async function readPiece(piece: string): Promise<void> {
	await pause();
	read.set(piece, (await isAboutDanger(piece)) ? supportFor(piece) : null);
}

/** Whole sentences, counted from where the middle begins, so that they stay the same while somebody goes on writing. */
const PIECES = /[^]{300,}?[.!?\n]+|[^]+$/g;

export function supportInTheMiddle(text: string): Support | null {
	if (text.length <= MOST_LETTERS) return null;
	const middle = text.slice(MOST_LETTERS / 2, -MOST_LETTERS / 2);
	let found: Support | null = null;
	for (const [piece] of middle.matchAll(PIECES)) {
		found ??= read.get(piece) ?? null;
		if (asked[piece]) continue;
		asked[piece] = true;
		queue = queue.then(() => readPiece(piece));
	}
	return found;
}
