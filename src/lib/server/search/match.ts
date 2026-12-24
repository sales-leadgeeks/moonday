/** Finds words in a text the way a person looks for them: "Cafe" finds "café", and order does not matter. */

const MARKS = /\p{M}/gu;
/** Lower case and without accents. */
const plain = (text: string) =>
	// Most text has none, and this runs over everything the user has.
	// eslint-disable-next-line no-control-regex
	/^[\x00-\x7f]*$/.test(text)
		? text.toLowerCase()
		: text.normalize('NFD').replace(MARKS, '').toLowerCase();

const MAX_TERMS = 8;

export type Match = { excerpt: string; marks: Array<[start: number, end: number]> };

/** The words of a query, longest first, because a longer one says no sooner. */
export function termsOf(query: string): string[] {
	const terms = plain(query).split(/\s+/).filter(Boolean);
	return [...new Set(terms)].sort((a, b) => b.length - a.length).slice(0, MAX_TERMS);
}

export function containsAll(text: string, terms: readonly string[]): boolean {
	if (terms.length === 0) return false;
	const searched = plain(text);
	return terms.every((term) => searched.includes(term));
}

const BEFORE = 50;
const LENGTH = 180;

/** The first place where one of the words stands, with what is around it. */
export function excerptOf(text: string, terms: readonly string[]): Match {
	const line = text.replace(/\s+/g, ' ').trim();
	// Without accents a text can get shorter, so each character remembers where it came from.
	let searched = '';
	const origin: number[] = [];
	let position = 0;
	for (const character of line) {
		for (const unit of plain(character)) {
			searched += unit;
			for (let index = 0; index < unit.length; index++) origin.push(position);
		}
		position += character.length;
	}
	origin.push(line.length);

	const places: Array<[number, number]> = [];
	for (const term of terms) {
		for (
			let at = searched.indexOf(term);
			at !== -1;
			at = searched.indexOf(term, at + term.length)
		) {
			places.push([origin[at], origin[at + term.length]]);
		}
	}
	places.sort((a, b) => a[0] - b[0]);
	const first = places[0]?.[0] ?? 0;

	// Whole words at both ends, unless one is longer than all there is room for.
	let start = first <= BEFORE ? 0 : line.indexOf(' ', first - BEFORE) + 1;
	if (start === 0 && first > BEFORE) start = first;
	if (start > first) start = first;
	let end = Math.min(line.length, start + LENGTH);
	if (end < line.length) {
		const space = line.lastIndexOf(' ', end);
		if (space > first) end = space;
	}
	const lead = start > 0 ? '…' : '';
	const marks: Match['marks'] = [];
	for (const [from, to] of places) {
		if (from < start || to > end) continue;
		const mark: [number, number] = [from - start + lead.length, to - start + lead.length];
		const last = marks.at(-1);
		if (last && mark[0] <= last[1]) last[1] = Math.max(last[1], mark[1]);
		else marks.push(mark);
	}
	return { excerpt: `${lead}${line.slice(start, end)}${end < line.length ? '…' : ''}`, marks };
}
