/** What MOONDAY could open the day with. Facts only; the wording belongs to the interface. */
export type DailyContinuity =
	/** The latest check-in was a stressful one. */
	| { source: 'stress' }
	/** Something the user wanted to be asked about, or a goal they set themselves. */
	| { source: 'thread' | 'goal'; memoryId: string; title: string }
	/** What the last conversation was about. */
	| { source: 'conversation'; title: string }
	| { source: 'check_in' };
