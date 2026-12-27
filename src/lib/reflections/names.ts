import { guideTexts } from '$lib/i18n/guide-names';
import type { EntryKind } from '$lib/types/journal';

export type GuideKind = Exclude<EntryKind, 'free'>;

export type GuideName = {
	kind: GuideKind;
	title: string;
	/** What it is for, in one sentence. */
	purpose: string;
};

const KINDS: readonly GuideKind[] = ['feeling', 'reframe', 'conversation', 'gratitude', 'evening'];

/** The guided reflections in the reader's language, for whoever only offers them. The questions are in `guides.ts`. */
export const guideNames = (): GuideName[] =>
	KINDS.map((kind) => ({
		kind,
		title: guideTexts.guideTitles[kind],
		purpose: guideTexts.guidePurposes[kind]
	}));
