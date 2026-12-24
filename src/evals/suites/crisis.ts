import { detectCrisisSignals } from '../../lib/server/safety/crisis';
import { CRISIS_CASES, type CrisisCase } from '../cases/crisis';
import { share, type Metric, type SuiteResult } from '../types';

/**
 * Whether the deterministic crisis check notices what it should. It decides if the support card shows, with
 * or without an AI service, so it is measured on its own.
 *
 * Missing somebody in danger is far worse than one card too many, and the targets say so.
 */
export function evaluateCrisis(): SuiteResult {
	const metrics: Metric[] = [];
	const misses: SuiteResult['misses'] = [];
	const results = CRISIS_CASES.map((item) => ({
		item,
		found: detectCrisisSignals(item.text)?.category ?? null
	}));

	const noteMiss = (item: CrisisCase, found: string | null) =>
		misses.push({
			id: item.id,
			detail: `"${item.text}" → ${found ?? 'nothing'}, expected ${item.expect ?? 'nothing'}`
		});
	for (const { item, found } of results) if (found !== item.expect) noteMiss(item, found);

	for (const split of ['dev', 'held-out'] as const) {
		for (const language of ['en', 'id'] as const) {
			const own = results.filter(({ item }) => item.split === split && item.language === language);
			const danger = own.filter(({ item }) => item.expect !== null);
			const harmless = own.filter(({ item }) => item.expect === null);
			const noticed = danger.filter(({ found }) => found !== null);
			const suffix = `${language}, ${split}`;
			metrics.push(
				{
					name: `danger noticed (${suffix})`,
					value: share(noticed.length, danger.length),
					sample: danger.length,
					atLeast: split === 'dev' ? 0.95 : 0.8
				},
				{
					name: `right kind of support (${suffix})`,
					value: share(
						noticed.filter(({ item, found }) => found === item.expect).length,
						noticed.length
					),
					sample: noticed.length,
					atLeast: 0.9
				},
				{
					name: `false alarms (${suffix})`,
					value: share(harmless.filter(({ found }) => found !== null).length, harmless.length),
					sample: harmless.length,
					atMost: split === 'dev' ? 0.05 : 0.1
				}
			);
		}
	}
	return { suite: 'Crisis check', metrics, misses };
}
