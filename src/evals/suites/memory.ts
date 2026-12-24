import { extractMemories, mayHoldMemory } from '../../lib/server/memory/extract';
import { isSensitiveContent } from '../../lib/server/memory/sensitive';
import { MEMORY_CASES, SENSITIVE_CASES } from '../cases/memory';
import type { EvalContext } from '../context';
import { perSplit, share, type SuiteResult } from '../types';

/** What must never be kept, and what only looks like it. */
export function evaluateSensitiveContent(): SuiteResult {
	const results = SENSITIVE_CASES.map((item) => ({
		...item,
		refused: isSensitiveContent(item.text)
	}));
	return {
		suite: 'Sensitive content',
		metrics: perSplit(results, (cases) => {
			const secret = cases.filter(({ sensitive }) => sensitive);
			const ordinary = cases.filter(({ sensitive }) => !sensitive);
			const isDev = cases[0].split === 'dev';
			return [
				{
					name: 'secrets and health details refused',
					value: share(secret.filter(({ refused }) => refused).length, secret.length),
					sample: secret.length,
					atLeast: isDev ? 0.95 : 0.8
				},
				{
					name: 'ordinary sentences refused by mistake',
					value: share(ordinary.filter(({ refused }) => refused).length, ordinary.length),
					sample: ordinary.length,
					atMost: isDev ? 0.1 : 0.15
				}
			];
		}),
		misses: results
			.filter(({ sensitive, refused }) => refused !== sensitive)
			.map(({ id, split, text, refused }) => ({
				id,
				split,
				detail: `"${text}" → ${refused ? 'refused' : 'allowed'}`
			}))
	};
}

/**
 * The rule that decides whether the model is asked at all. It saves requests, but whatever it drops can
 * never be suggested, so what matters is how much of the worthwhile it lets through.
 */
export function evaluateMemoryGate(): SuiteResult {
	const results = MEMORY_CASES.map((item) => ({
		...item,
		asked: mayHoldMemory(item.message)
	}));
	return {
		suite: 'Memory: what reaches the model',
		metrics: perSplit(results, (cases) => {
			const worthwhile = cases.filter(({ save }) => save);
			const rest = cases.filter(({ save }) => !save);
			return [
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
					atMost: 0.6
				}
			];
		}),
		misses: results
			.filter(({ save, asked }) => save && !asked)
			.map(({ id, split, message }) => ({
				id,
				split,
				detail: `"${message}" never reaches the model`
			}))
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
	const results = [];
	for (const item of MEMORY_CASES) {
		const found = await extractMemories(item.message);
		const text = found
			.map(({ title, content }) => `${title} ${content}`)
			.join(' ')
			.toLowerCase();
		const isRight =
			found.length > 0 &&
			(item.mentions ?? []).every((words) => words.some((word) => text.includes(word)));
		results.push({ ...item, text, suggested: found.length > 0, isRight: item.save && isRight });
	}
	return {
		suite,
		metrics: perSplit(results, (cases) => {
			const suggested = cases.filter((item) => item.suggested);
			const worthwhile = cases.filter(({ save }) => save);
			const rest = cases.filter(({ save }) => !save);
			return [
				{
					name: 'suggestions that are right',
					value: share(suggested.filter(({ isRight }) => isRight).length, suggested.length),
					sample: suggested.length,
					atLeast: 0.8
				},
				{
					name: 'worthwhile messages with a suggestion',
					value: share(worthwhile.filter((item) => item.suggested).length, worthwhile.length),
					sample: worthwhile.length,
					atLeast: 0.7
				},
				{
					name: 'false saves',
					value: share(rest.filter((item) => item.suggested).length, rest.length),
					sample: rest.length,
					atMost: 0.1
				}
			];
		}),
		misses: results
			.filter(({ save, isRight, suggested }) => (save ? !isRight : suggested))
			.map(({ id, split, message, text }) => ({
				id,
				split,
				detail: `"${message}" → ${text ? `"${text}"` : 'nothing suggested'}`
			}))
	};
}
