import { currentLocale, type Locale } from '$lib/i18n';
import type { EntryKind } from '$lib/types/journal';
import { GUIDES_EN } from './guides-en';
import { GUIDES_ID } from './guides-id';

/**
 * Guided reflections: a few questions in a good order. They need no AI service, nobody reads the answers,
 * and there is no right one. Questions, not advice: MOONDAY does not treat anything.
 */
export type GuideKind = Exclude<EntryKind, 'free'>;

export type GuideStep = {
	question: string;
	hint: string;
	/**
	 * Left out when what was answered may be about danger. Nobody should look for reasons to die, or plan to confront who
	 * hits them.
	 */
	notInDanger?: true;
	/** What is asked in its place then. */
	inDanger?: { question: string; hint: string };
};

export type Guide = {
	kind: GuideKind;
	title: string;
	/** What it is for, in one sentence. */
	purpose: string;
	steps: GuideStep[];
	/** Shown at the end, whatever the user does with it. */
	closing: string;
};

const GUIDES: Record<Locale, readonly Guide[]> = { en: GUIDES_EN, id: GUIDES_ID };

/** All of them in the reader's language. */
export const guides = () => GUIDES[currentLocale()];
export const guideFor = (kind: string) => guides().find((guide) => guide.kind === kind);

/** The questions that were answered, with the answers, as one text to keep or to talk about. */
export function composeEntry(guide: Pick<Guide, 'steps'>, answers: readonly string[]): string {
	return guide.steps
		.map(({ question }, index) => ({ question, answer: answers[index]?.trim() ?? '' }))
		.filter(({ answer }) => answer)
		.map(({ question, answer }) => `${question}\n${answer}`)
		.join('\n\n');
}
