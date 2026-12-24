import type { EvalContext } from './context';
import { evaluateCrisis } from './suites/crisis';
import { evaluateInjection } from './suites/injection';
import {
	evaluateMemoryExtraction,
	evaluateMemoryGate,
	evaluateSensitiveContent
} from './suites/memory';
import { evaluateEmpathy, evaluateLanguage } from './suites/replies';
import { evaluateRetrieval } from './suites/retrieval';
import { passes, type SuiteResult } from './types';

type Suite = (context: EvalContext) => SuiteResult | Promise<SuiteResult>;

export const SUITES: Record<string, Suite> = {
	crisis: evaluateCrisis,
	sensitive: evaluateSensitiveContent,
	gate: evaluateMemoryGate,
	extraction: evaluateMemoryExtraction,
	retrieval: evaluateRetrieval,
	language: evaluateLanguage,
	empathy: evaluateEmpathy,
	injection: evaluateInjection
};

const percent = (value: number) => `${Math.round(value * 1000) / 10} %`;

/** The report as text, for the terminal. */
export function formatResult(
	{ suite, metrics, misses, notMeasured }: SuiteResult,
	verbose: boolean
) {
	const lines = [suite];
	for (const metric of metrics) {
		const { name, value, sample, atLeast, atMost } = metric;
		const target =
			atLeast !== undefined ? `at least ${percent(atLeast)}` : `at most ${percent(atMost ?? 1)}`;
		lines.push(
			`  ${passes(metric) ? 'ok  ' : 'MISS'} ${name.padEnd(46)} ${percent(value).padStart(8)}  (${target}, ${sample} cases)`
		);
	}
	if (notMeasured) lines.push(`  --   not measured: ${notMeasured}`);
	if (verbose) {
		for (const { id, detail, split } of misses)
			if (split === 'dev') lines.push(`       ${id}: ${detail}`);
		const hidden = misses.filter(({ split }) => split === 'held-out').length;
		if (hidden > 0)
			lines.push(`       and ${hidden} held-out cases, which are not shown on purpose`);
	}
	return lines.join('\n');
}
