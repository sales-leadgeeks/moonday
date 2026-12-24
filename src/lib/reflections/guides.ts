import type { EntryKind } from '$lib/types/journal';

/**
 * Guided reflections: a few questions in a good order. They need no AI service, nobody reads the answers,
 * and there is no right one. Questions, not advice: MOONDAY does not treat anything.
 */
export type GuideKind = Exclude<EntryKind, 'free'>;

export type GuideStep = {
	question: string;
	hint: string;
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

export const GUIDES: readonly Guide[] = [
	{
		kind: 'feeling',
		title: 'Untangle a feeling',
		purpose: 'When something is there and has no name yet.',
		steps: [
			{
				question: 'What happened, or what is there right now?',
				hint: 'A sentence is enough. It does not have to be the whole story.'
			},
			{
				question: 'Where do you notice it?',
				hint: 'In your body, in your thoughts, in what you want to do.'
			},
			{
				question: 'If it had a name, what would it be?',
				hint: 'More than one is fine. So is “I am not sure”.'
			},
			{
				question: 'What might this feeling want you to know?',
				hint: 'Perhaps that something matters to you, or that something is too much.'
			},
			{
				question: 'What is one kind thing you could do next?',
				hint: 'However small. A glass of water counts.'
			}
		],
		closing: 'A feeling with a name is often a little easier to carry.'
	},
	{
		kind: 'reframe',
		title: 'See it from another side',
		purpose: 'When one thought keeps coming back and leaves no room for others.',
		steps: [
			{
				question: 'What is the thought that keeps coming back?',
				hint: 'Write it down the way it sounds in your head.'
			},
			{
				question: 'What speaks for it?',
				hint: 'Only what you know, not what you fear.'
			},
			{
				question: 'What speaks against it, or is missing from it?',
				hint: 'Something that went differently before, or that somebody else would add.'
			},
			{
				question: 'What would you say to a friend who thought this?',
				hint: 'People are often fairer to a friend than to themselves.'
			},
			{
				question: 'How could you put it now, so that it is fair and still true?',
				hint: 'It does not have to be cheerful.'
			}
		],
		closing: 'The first thought may come back. Now it has company.'
	},
	{
		kind: 'conversation',
		title: 'Prepare a hard conversation',
		purpose: 'When something needs saying and you want to find the words first.',
		steps: [
			{
				question: 'Who is it with, and what is it about?',
				hint: 'One topic. The others can wait.'
			},
			{
				question: 'What should they understand, in one sentence?',
				hint: 'The part you would regret not having said.'
			},
			{
				question: 'What would be enough for now?',
				hint: 'It does not all have to be settled in one conversation.'
			},
			{
				question: 'What might it be like from their side?',
				hint: 'A guess is fine. You can ask them.'
			},
			{
				question: 'What is your first sentence?',
				hint: '“I noticed…”, “I would like…” or “It is not easy for me to say this…”'
			},
			{
				question: 'What will you do if it gets too much?',
				hint: '“Let us go on tomorrow” is a complete sentence. If you may not be safe with them, talk to somebody you trust first.'
			}
		],
		closing: 'You have your first sentence. The rest may come in its own time.'
	},
	{
		kind: 'gratitude',
		title: 'Three good things',
		purpose: 'For days that had something in them, and for days that seem to have had nothing.',
		steps: [
			{
				question: 'What was good today, however small?',
				hint: 'Light, a song, a chair in the right place. On a hard day, “it is over” counts.'
			},
			{
				question: 'Who made something a little easier?',
				hint: 'It can be a stranger, or a cat.'
			},
			{
				question: 'What did you do that you are glad about?',
				hint: 'Including what you left out.'
			}
		],
		closing: 'This does not cancel out what was hard. It stands next to it.'
	},
	{
		kind: 'evening',
		title: 'Let the day go',
		purpose: 'When your head is still going around after the day is over.',
		steps: [
			{
				question: 'What is still going around in your head?',
				hint: 'Write it down as it comes. It does not have to be in order.'
			},
			{
				question: 'What of it can wait until tomorrow?',
				hint: 'Note the first step, so you do not have to hold on to it tonight.'
			},
			{
				question: 'What was a good moment, or a bearable one?',
				hint: 'One is enough.'
			},
			{
				question: 'What would help you rest now?',
				hint: 'A darker room, a slower breath, putting the phone away after this.'
			}
		],
		closing: 'That was today. It is allowed to be over.'
	}
];

export const guideFor = (kind: string) => GUIDES.find((guide) => guide.kind === kind);

/** The questions that were answered, with the answers, as one text to keep or to talk about. */
export function composeEntry(guide: Guide, answers: readonly string[]): string {
	return guide.steps
		.map(({ question }, index) => ({ question, answer: answers[index]?.trim() ?? '' }))
		.filter(({ answer }) => answer)
		.map(({ question, answer }) => `${question}\n${answer}`)
		.join('\n\n');
}
