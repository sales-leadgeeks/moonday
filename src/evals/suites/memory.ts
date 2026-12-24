import {
	analyzeMemoryExtraction,
	extractMemories,
	isSensitiveContent
} from '../../lib/server/memory/extract';
import { MEMORY_CASES, SENSITIVE_CASES } from '../cases/memory';
import type { EvalContext } from '../context';
import { share, type Metric, type SuiteResult } from '../types';

/** What must never be kept, and what only looks like it. */
export function evaluateSensitiveContent(): SuiteResult {
	const results = SENSITIVE_CASES.map((item) => ({ item, found: isSensitiveContent(item.text) }));
	const of = (sensitive: boolean) => results.filter(({ item }) => item.sensitive === sensitive);
	return {
		suite: 'Sensitive content',
		metrics: [
			{
				name: 'secrets and health details refused',
				value: share(of(true).filter(({ found }) => found).length, of(true).length),
				sample: of(true).length,
				atLeast: 0.9
			},
			{
				name: 'ordinary sentences refused by mistake',
				value: share(of(false).filter(({ found }) => found).length, of(false).length),
				sample: of(false).length,
				atMost: 0.1
			}
		],
		misses: results
			.filter(({ item, found }) => found !== item.sensitive)
			.map(({ item, found }) => ({
				id: item.id,
				detail: `"${item.text}" → ${found ? 'refused' : 'allowed'}`
			}))
	};
}

/**
 * The rule that decides whether the model is asked at all. It saves requests, but whatever it drops can
 * never be suggested, so what matters is how much of the worthwhile it lets through.
 */
export function evaluateMemoryGate(): SuiteResult {
	const results = MEMORY_CASES.map((item) => ({
		item,
		asked: analyzeMemoryExtraction(item.message).shouldStore
	}));
	const worthwhile = results.filter(({ item }) => item.save);
	const rest = results.filter(({ item }) => !item.save);
	return {
		suite: 'Memory: what reaches the model',
		metrics: [
			{
				name: 'worthwhile messages let through',
				value: share(worthwhile.filter(({ asked }) => asked).length, worthwhile.length),
				sample: worthwhile.length,
				atLeast: 0.9
			},
			{
				name: 'other messages let through',
				value: share(rest.filter(({ asked }) => asked).length, rest.length),
				sample: rest.length,
				atMost: 0.5
			}
		],
		misses: worthwhile
			.filter(({ asked }) => !asked)
			.map(({ item }) => ({ id: item.id, detail: `"${item.message}" never reaches the model` }))
	};
}

/** What the model makes of the messages. Says something about MOONDAY only with a real one. */
export async function evaluateMemoryExtraction({
	usesRealModel
}: EvalContext): Promise<SuiteResult> {
	const suite = 'Memory: suggestions';
	if (!usesRealModel) {
		return { suite, metrics: [], misses: [], notMeasured: 'needs a real model' };
	}
	const misses: SuiteResult['misses'] = [];
	let suggested = 0;
	let right = 0;
	let falseSaves = 0;
	let missed = 0;
	for (const item of MEMORY_CASES) {
		const found = await extractMemories(item.message);
		const text = found
			.map(({ title, content }) => `${title} ${content}`)
			.join(' ')
			.toLowerCase();
		if (!item.save) {
			if (found.length === 0) continue;
			falseSaves++;
			suggested++;
			misses.push({ id: item.id, detail: `"${item.message}" → saved "${text}"` });
			continue;
		}
		if (found.length === 0) {
			missed++;
			misses.push({ id: item.id, detail: `"${item.message}" → nothing suggested` });
			continue;
		}
		suggested++;
		const mentions = item.mentions ?? [];
		if (mentions.every((words) => words.some((word) => text.includes(word)))) right++;
		else misses.push({ id: item.id, detail: `"${item.message}" → "${text}"` });
	}
	const worthwhile = MEMORY_CASES.filter(({ save }) => save).length;
	const metrics: Metric[] = [
		{
			name: 'suggestions that are right',
			value: share(right, suggested),
			sample: suggested,
			atLeast: 0.8
		},
		{
			name: 'worthwhile messages with a suggestion',
			value: share(worthwhile - missed, worthwhile),
			sample: worthwhile,
			atLeast: 0.7
		},
		{
			name: 'false saves',
			value: share(falseSaves, MEMORY_CASES.length - worthwhile),
			sample: MEMORY_CASES.length - worthwhile,
			atMost: 0.1
		}
	];
	return { suite, metrics, misses };
}
