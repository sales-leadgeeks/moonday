export const DAY_PARTS = ['morning', 'afternoon', 'evening', 'night'] as const;
export type DayPart = (typeof DAY_PARTS)[number];

/** What seems to go together with a lighter or heavier mood. */
export type PatternSubject =
	/** 0 is Sunday. */
	| { kind: 'weekday'; weekday: number }
	| { kind: 'daypart'; part: DayPart }
	/** A word the user used, as they wrote it. */
	| { kind: 'topic'; word: string };

/** Something that may be a pattern. Facts only; the careful wording belongs to the interface. */
export type PatternInsight = PatternSubject & {
	/** Names the pattern, so that it can be dismissed. */
	key: string;
	direction: 'lighter' | 'heavier';
	/** On how many of the days looked at it was so. */
	days: number;
	outOf: number;
	/** Average mood on those days and on the others, from -5 to 5. */
	average: number;
	otherwise: number;
	/** The days themselves, newest first. */
	evidence: string[];
};

export type PatternReport = {
	insights: PatternInsight[];
	/** Days with a check-in or a conversation, and how many it takes before anything is said. */
	daysSeen: number;
	daysNeeded: number;
};
