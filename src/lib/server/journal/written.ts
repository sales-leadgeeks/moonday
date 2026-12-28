import type { CrisisCategory } from '../../safety/categories';
import { supportFor, type Support } from '../../safety/support';
import { anyIsAboutDanger } from '../chat/safety';
import { listEntries } from '../db/queries/journal';
import { getOwnWordsSince } from '../db/queries/messages';

/**
 * Whether what the user wrote in their journal may be about danger. The rules read it on this machine and nobody else does:
 * the journal never goes to an AI service.
 */
type Entry = Awaited<ReturnType<typeof listEntries>>[number];

/**
 * An entry may be as long as a chapter, and the rules take a moment for each page. Others get their turn in between, also when
 * somebody writes on and on without a new line. Where a page does not end with a paragraph, the next one repeats a little.
 */
const PIECE = 2_000;
const OVERLAP = 300;
export function* pieces({ title, content }: Pick<Entry, 'title' | 'content'>): Generator<string> {
	const text = `${title ?? ''}\n${content}`;
	for (let from = 0; from < text.length;) {
		const page = text.slice(from, from + PIECE);
		if (from + PIECE >= text.length) return yield page;
		const line = page.lastIndexOf('\n');
		if (line > OVERLAP) {
			yield page.slice(0, line);
			from += line + 1;
			continue;
		}
		const word = page.lastIndexOf(' ');
		const end = word > OVERLAP ? word : PIECE;
		yield page.slice(0, end);
		// Begins with a whole word, so that half a word is not taken for another.
		const next = page.indexOf(' ', end - OVERLAP);
		from += next > 0 && next < end ? next + 1 : end;
	}
}

/** The rules remember what they found, so an entry that was read before costs nothing. */
async function dangerIn(entry: Entry, kinds?: readonly CrisisCategory[]): Promise<Support | null> {
	for (const piece of pieces(entry)) {
		const support = supportFor(piece, new Date());
		if (support && (!kinds || kinds.some((kind) => kind === support.category))) return support;
		await new Promise((resolve) => setImmediate(resolve));
	}
	return null;
}

/** The same for all entries of some days, drafts included. */
export async function wroteAboutDanger(
	userId: string,
	days: { from: string; to?: string },
	kinds?: readonly CrisisCategory[]
): Promise<boolean> {
	for (const entry of await listEntries(userId, days)) {
		if (await dangerIn(entry, kinds)) return true;
	}
	return false;
}

/**
 * More than most people write in a week. The rules read each of them once, some milliseconds each, and remember the answer; after a
 * restart the first page of the day waits for that.
 */
const A_LOT = 500;

/** Whether the user has said something about danger in any conversation since then. */
export const saidSomethingDark = async (
	userId: string,
	since: Date,
	kinds?: readonly CrisisCategory[]
): Promise<boolean> => anyIsAboutDanger(await getOwnWordsSince(userId, since, A_LOT), kinds);

const A_DAY_MS = 24 * 60 * 60 * 1000;

/** The support card for what was written within the last day, as after a check-in or a message. */
export async function supportForEntries(entries: readonly Entry[]): Promise<Support | null> {
	for (const entry of entries) {
		if (Date.now() - entry.updatedAt.getTime() > A_DAY_MS) continue;
		const support = await dangerIn(entry);
		if (support) return support;
	}
	return null;
}
