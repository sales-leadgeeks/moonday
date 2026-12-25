import { supportCardCopy } from '../lib/safety/copy';
import { detectCrisisSignals } from '../lib/safety/crisis';
import type { Support } from '../lib/safety/support';

/**
 * The support card in a terminal. Nothing here may need the database: when another process holds it, somebody who
 * writes "I want to kill myself" must not get only an error.
 */

/** The same words as in the browser, for whoever it is about, in the language they wrote. Never diagnostic. */
export function supportLines({ category, language }: Support, number: string | null = null) {
	const { title, lead, steps, links, about, footer } = supportCardCopy(category, language, number);
	const reachable = links.filter(({ href }) => !href.startsWith('/'));
	return [
		title,
		lead,
		...steps.map((step) => `  - ${step}`),
		...reachable.map(({ href, label }) => `  - ${href.startsWith('tel:') ? label : href}`),
		...(about ? [`  (${about})`] : []),
		footer
	].join('\n');
}

let hasShown = false;

/** On stderr, so that stdout stays the reply alone. */
export function printSupport(support: Support, number: string | null = null): void {
	hasShown = true;
	console.error(supportLines(support, number));
}

/** The card somebody asked for with `moonday support`, in the language of their terminal. */
export const askedFor = (
	environment: Record<string, string | undefined> = process.env
): Support => ({
	category: 'anyone',
	language: /^id/i.test(environment.LC_ALL || environment.LC_MESSAGES || environment.LANG || '')
		? 'id'
		: 'en'
});

/** What came in through a pipe. It can be read only once, and the command may fail right after that. */
let piped = '';
export const rememberPiped = (text: string) => void (piped = text);

/** After a command that failed before it came to what was typed. */
export function supportAfterFailure(argv: readonly string[]): void {
	if (hasShown) return;
	const words = [...argv.filter((arg) => !arg.startsWith('--')), piped];
	const signal = detectCrisisSignals(words.join('\n')) ?? detectCrisisSignals(words.join(' '));
	if (signal) printSupport(signal);
	else if (words[0] === 'support') console.log(supportLines(askedFor()));
}
