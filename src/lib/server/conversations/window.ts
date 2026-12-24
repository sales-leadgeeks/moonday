import { getConfig } from '../config';

/**
 * How much of a conversation goes along with a message. Everything since the recap does, so nothing falls
 * between the two; `summary.ts` moves the recap forward before that becomes too much.
 */

/** Roughly how many tokens a text costs. Services count differently; a budget does not need to be exact. */
export const estimateTokens = (text: string) => Math.ceil(text.length / 3.5) + 4;

export const tokensOf = (messages: ReadonlyArray<{ content: string }>) =>
	messages.reduce((sum, { content }) => sum + estimateTokens(content), 0);

/** However long they are, the last few messages always go along. */
export const MIN_WINDOW_MESSAGES = 4;

/** However short they are, no more than this many are open at a time. */
export const MAX_OPEN_MESSAGES = 400;

export const historyBudget = () => getConfig().chat.historyTokens;

/** The newest messages (given oldest first) that fit into `budget`, still oldest first. */
export function fitWindow<T extends { content: string }>(
	messages: readonly T[],
	budget: number
): T[] {
	let used = 0;
	let start = messages.length;
	while (start > 0) {
		used += estimateTokens(messages[start - 1].content);
		if (used > budget && messages.length - start >= MIN_WINDOW_MESSAGES) break;
		start -= 1;
	}
	return messages.slice(start);
}

/** The oldest messages that fit into `budget`, but at least one. */
export function takeOldest<T extends { content: string }>(
	messages: readonly T[],
	budget: number
): T[] {
	let used = 0;
	let end = 0;
	while (end < messages.length) {
		used += estimateTokens(messages[end].content);
		if (used > budget && end > 0) break;
		end += 1;
	}
	return messages.slice(0, end);
}
