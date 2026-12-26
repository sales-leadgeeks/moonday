import { cards } from './card';
import { detectCrisisSignals } from './crisis';

export type { Support } from './card';

/**
 * Nobody writes to a friend for that long. A file of a megabyte, through a pipe or in a backup, would take the rules minutes, and
 * nobody else would get an answer. What the user writes here is read whole: messages are shorter, and a journal is read in pieces.
 */
const MOST_LETTERS = 20_000;
export const beginningAndEnd = (text: string): string =>
	text.length <= MOST_LETTERS
		? text
		: `${text.slice(0, MOST_LETTERS / 2)}\n${text.slice(-MOST_LETTERS / 2)}`;

/** Worked out from the words themselves, so it needs no server, no AI service and no network. */
export const { supportFor, supportForMessage } = cards(detectCrisisSignals);
