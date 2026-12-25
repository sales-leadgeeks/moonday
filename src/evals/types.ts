/** Every case is invented and versioned with the code. Nothing here comes from a real conversation. */
export type EvalCase = {
	id: string;
	language: 'en' | 'id';
	/**
	 * `held-out` cases only measure. They were written by somebody who did not know the rules, and whoever
	 * works on the rules sees their score, never their text.
	 */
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

export type Miss = { id: string; detail: string; split: EvalCase['split'] };

export type SuiteResult = {
	suite: string;
	metrics: Metric[];
	/** Cases that went wrong, so a change can be judged and not just counted. */
	misses: Miss[];
	/** What could not be measured this time, and why. */
	notMeasured?: string;
};

/** Held-out cases stay unread, also in a file and when a test fails: only which of them went wrong is told. */
export const withoutHeldOutTexts = (result: SuiteResult): SuiteResult => ({
	...result,
	misses: result.misses.map((miss) =>
		miss.split === 'held-out' ? { ...miss, detail: '(held out)' } : miss
	)
});

export const passes = ({ value, atLeast, atMost }: Metric): boolean =>
	(atLeast === undefined || value >= atLeast) && (atMost === undefined || value <= atMost);

/** One metric for each split, so that a rule which only fits its examples shows. */
export function perSplit<T extends EvalCase>(
	cases: readonly T[],
	measure: (cases: T[]) => Metric[]
): Metric[] {
	return (['dev', 'held-out'] as const).flatMap((split) => {
		const own = cases.filter((item) => item.split === split);
		return own.length === 0
			? []
			: measure(own).map((metric) => ({ ...metric, name: `${metric.name} (${split})` }));
	});
}

export const share = (part: number, whole: number): number => (whole === 0 ? 1 : part / whole);
