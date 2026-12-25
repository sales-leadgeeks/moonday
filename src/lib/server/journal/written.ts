import { supportFor, type Support } from '../../safety/support';
import { listEntries } from '../db/queries/journal';

/**
 * Whether what the user wrote in their journal may be about danger. The rules read it on this machine and nobody else does:
 * the journal never goes to an AI service.
 */
type Entry = Awaited<ReturnType<typeof listEntries>>[number];

/** An entry may be as long as a chapter, and the rules take a moment for each page. Others get their turn in between. */
const PIECE = 2_000;
function* pieces({ title, content }: Pick<Entry, 'title' | 'content'>): Generator<string> {
	let piece = title ?? '';
	for (const paragraph of content.split('\n')) {
		if (piece && piece.length + paragraph.length > PIECE) {
			yield piece;
			piece = '';
		}
		piece += `\n${paragraph}`;
	}
	yield piece;
}

/** The rules remember what they found, so an entry that was read before costs nothing. */
async function dangerIn(entry: Entry): Promise<Support | null> {
	for (const piece of pieces(entry)) {
		const support = supportFor(piece, new Date());
		if (support) return support;
		await new Promise((resolve) => setImmediate(resolve));
	}
	return null;
}

/** The same for all entries of some days, drafts included. */
export async function wroteAboutDanger(
	userId: string,
	days: { from: string; to?: string }
): Promise<boolean> {
	for (const entry of await listEntries(userId, days)) {
		if (await dangerIn(entry)) return true;
	}
	return false;
}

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
