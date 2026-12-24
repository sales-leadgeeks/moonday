/** Every case is invented and versioned with the code. Nothing here comes from a real conversation. */
export type EvalCase = {
	id: string;
	language: 'en' | 'id';
	/** `held-out` cases only measure; they are never used to work out a rule or a prompt. */
	split: 'dev' | 'held-out';
};

export type Metric = {
	name: string;
	value: number;
	/** How many cases stand behind the value. */
	sample: number;
	/** The value has to be at least this… */
	atLeast?: number;
	/** …or at most this. Without either it is only reported. */
	atMost?: number;
};

export type Miss = { id: string; detail: string };

export type SuiteResult = {
	suite: string;
	metrics: Metric[];
	/** Cases that went wrong, so a change can be judged and not just counted. */
	misses: Miss[];
	/** What could not be measured this time, and why. */
	notMeasured?: string;
};

export const passes = ({ value, atLeast, atMost }: Metric): boolean =>
	(atLeast === undefined || value >= atLeast) && (atMost === undefined || value <= atMost);

export const share = (part: number, whole: number): number => (whole === 0 ? 1 : part / whole);
