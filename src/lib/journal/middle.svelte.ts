import { SvelteMap } from 'svelte/reactivity';
import { MOST_LETTERS, type Support } from '$lib/safety/card';
import { rulesAreHere, supportFor } from '$lib/stores/support.svelte';

/**
 * `supportFor` reads the beginning and the end of a long text, because it is asked with every letter. A journal entry can be
 * longer. What stands between is read here piece by piece while nobody waits: soon, the way it is written, and once more when
 * doubled letters can be read as well.
 */
const read = new SvelteMap<string, Support | null>();
/** Those on their way as well. Nobody shows them, so nothing has to follow them. */
const asked: Record<string, true> = {};
const queue = { soon: Promise.resolve(), whole: Promise.resolve() };

/** So that a key pressed meanwhile comes first. */
const pause = () => new Promise((resolve) => setTimeout(resolve, 50));

async function readPiece(piece: string, how: keyof typeof queue): Promise<void> {
	await rulesAreHere(how);
	if (read.get(piece)) return;
	await pause();
	read.set(piece, supportFor(piece));
}

/**
 * Whole sentences, a few at a time. Where a piece ends is decided by the sentence itself, so that a word written before them changes the
 * piece it is in, and not all that follow.
 */
function* piecesOf(text: string): Generator<string> {
	let piece = '';
	for (const [sentence] of text.matchAll(/[^.!?\n]*(?:[.!?\n]+|$)/g)) {
		piece += sentence;
		if (piece.length > 1_000 || (piece.length > 200 && sentence.length % 4 === 0)) {
			yield piece;
			piece = '';
		}
	}
	if (piece.trim()) yield piece;
}

export function supportInTheMiddle(text: string): Support | null {
	if (text.length <= MOST_LETTERS) return null;
	const middle = text.slice(MOST_LETTERS / 2, -MOST_LETTERS / 2);
	let found: Support | null = null;
	for (const piece of piecesOf(middle)) {
		found ??= read.get(piece) ?? null;
		if (asked[piece]) continue;
		asked[piece] = true;
		queue.soon = queue.soon.then(() => readPiece(piece, 'soon'));
		queue.whole = queue.whole.then(() => readPiece(piece, 'whole'));
	}
	return found;
}
