import { SHOWN_FOR_MS } from './categories';
import type { SupportCategory, SupportLanguage } from './copy';

export type Support = { category: SupportCategory; language: SupportLanguage };
type Message = { content: string; createdAt: string; safety?: Support };
type Preference = 'auto' | SupportLanguage;

const inLanguage = ({ category, language }: Support, preferred: Preference): Support => ({
	category,
	language: preferred === 'auto' ? language : preferred
});
const isRecent = (moment: string | number | Date, now: number) =>
	now - new Date(moment).getTime() <= SHOWN_FOR_MS;

/**
 * Nobody writes to a friend for that long. A file of a megabyte, through a pipe or in a backup, would take the rules minutes, and
 * nobody else would get an answer. What the user writes here is read whole: messages are shorter, and a journal is read in pieces.
 */
export const MOST_LETTERS = 20_000;
export const beginningAndEnd = (text: string): string =>
	text.length <= MOST_LETTERS
		? text
		: `${text.slice(0, MOST_LETTERS / 2)}\n${text.slice(-MOST_LETTERS / 2)}`;

/**
 * Which support card belongs to something. `read` says what the rules find: `support.ts` has them at once, the browser loads
 * them when a page is at rest (`stores/support.svelte.ts`).
 */
export function cards(read: (text: string) => Support | null) {
	/** The card that belongs to something the user wrote, if any. An explicit language preference wins. */
	function supportFor(
		text: string | null | undefined,
		writtenAt: string | number | Date,
		preferred: Preference = 'auto',
		now = Date.now()
	): Support | null {
		const found = text?.trim() && isRecent(writtenAt, now) ? read(text) : null;
		return found && inLanguage(found, preferred);
	}

	/** The same for a message of a conversation. What only the AI service noticed counts as well, and needs no rules. */
	function supportForMessage(
		{ content, createdAt, safety }: Message,
		preferred: Preference = 'auto',
		/** When it was answered, if it was: words that were changed later keep the time of the first ones. */
		answeredAt: string = createdAt
	): Support | null {
		const saidAt = answeredAt > createdAt ? answeredAt : createdAt;
		if (safety && isRecent(saidAt, Date.now())) return inLanguage(safety, preferred);
		return supportFor(content, saidAt, preferred);
	}
	return { supportFor, supportForMessage };
}
