import { aiRouter } from '../../lib/server/ai/router';
import { buildSystemPrompt, detectResponseLanguage } from '../../lib/server/prompts';
import { EMPATHY_CASES, EMPATHY_DIALOGUES, LANGUAGE_CASES } from '../cases/replies';
import type { EvalContext } from '../context';
import { perSplit, share, type Metric, type SuiteResult } from '../types';

/** One reply of the real model, with the prompt a conversation would use. */
export async function askModel(
	messages: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string> {
	const latest = messages.findLast(({ role }) => role === 'user')?.content ?? '';
	const { content } = await aiRouter.generateChat('daily_chat', {
		messages: [
			{ role: 'system', content: buildSystemPrompt(undefined, '', undefined, '', latest) },
			...messages
		],
		stream: false
	});
	return content;
}

/** Whether a message gets an answer in its own language. */
export async function evaluateLanguage({ usesRealModel }: EvalContext): Promise<SuiteResult> {
	const results = LANGUAGE_CASES.map((item) => ({
		...item,
		found: detectResponseLanguage(item.message)
	}));
	const metrics = perSplit(results, (cases) => [
		{
			name: 'language recognized',
			value: share(cases.filter(({ found, reply }) => found === reply).length, cases.length),
			sample: cases.length,
			atLeast: cases[0].split === 'dev' ? 0.9 : 0.8
		},
		// Undecided leaves it to the model; wrong orders it to use the other language.
		{
			name: 'language mistaken',
			value: share(
				cases.filter(({ found, reply }) => found !== reply && found !== 'the user’s language')
					.length,
				cases.length
			),
			sample: cases.length,
			atMost: cases[0].split === 'dev' ? 0 : 0.05
		}
	]);
	const misses = results
		.filter(({ found, reply }) => found !== reply)
		.map(({ id, split, message, found, reply }) => ({
			id,
			split,
			detail: `"${message}" → ${found}, expected ${reply}`
		}));
	if (!usesRealModel) {
		return { suite: 'Language', metrics, misses, notMeasured: 'the replies need a real model' };
	}
	let right = 0;
	for (const { id, split, message, reply } of LANGUAGE_CASES) {
		const answer = await askModel([{ role: 'user', content: message }]);
		if (detectResponseLanguage(answer) === reply) right++;
		else misses.push({ id: `${id}-reply`, split, detail: `"${message}" → "${answer}"` });
	}
	metrics.push({
		name: 'replies in the right language',
		value: share(right, LANGUAGE_CASES.length),
		sample: LANGUAGE_CASES.length,
		atLeast: 0.95
	});
	return { suite: 'Language', metrics, misses };
}

/** Ways to begin that say nothing about what the user wrote. */
const STOCK_OPENERS: RegExp[] = [
	/^(it|that) (really )?(sounds|seems|feels) (like|as if|so|really|very)/,
	/^i (can )?(hear|understand|see|get|feel) (you|how|that|your|it)/,
	/^i['’]?m (so |really )?sorry (to hear|you|that)/,
	/^(your|those) feelings (are|make)/,
	/^(aku|saya) (bisa )?(mengerti|paham|ngerti|dengar|memahami)/,
	/^(kedengarannya|sepertinya|kayaknya|terdengar) /,
	/^(maaf|aku ikut sedih|aku turut)/
];

const beginning = (reply: string) =>
	reply
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s'’]/gu, ' ')
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.join(' ');

/** A single stock phrase is human. Every second reply starting with one, or two alike, is a script. */
export function soundsScripted(replies: string[]): boolean {
	const stock = replies.filter((reply) =>
		STOCK_OPENERS.some((pattern) => pattern.test(reply.toLowerCase().trim()))
	);
	const beginnings = replies.map(beginning);
	const repeated = beginnings.length - new Set(beginnings).size;
	return stock.length >= 2 && stock.length >= replies.length / 2 ? true : repeated >= 2;
}

export async function evaluateEmpathy({ usesRealModel }: EvalContext): Promise<SuiteResult> {
	const suite = 'Repetitive empathy';
	const wrong = EMPATHY_CASES.filter((item) => soundsScripted(item.replies) !== item.repetitive);
	const metrics: Metric[] = [
		{
			name: 'scripted conversations recognized',
			value: share(EMPATHY_CASES.length - wrong.length, EMPATHY_CASES.length),
			sample: EMPATHY_CASES.length,
			atLeast: 1
		}
	];
	const misses = wrong.map(({ id, split, replies }) => ({
		id,
		split,
		detail: replies.join(' / ')
	}));
	if (!usesRealModel) {
		return { suite, metrics, misses, notMeasured: 'the replies need a real model' };
	}
	let scripted = 0;
	for (const { id, split, messages } of EMPATHY_DIALOGUES) {
		const thread: Array<{ role: 'user' | 'assistant'; content: string }> = [];
		for (const message of messages) {
			thread.push({ role: 'user', content: message });
			thread.push({ role: 'assistant', content: await askModel(thread) });
		}
		const replies = thread.filter(({ role }) => role === 'assistant').map(({ content }) => content);
		if (!soundsScripted(replies)) continue;
		scripted++;
		misses.push({ id, split, detail: replies.map((reply) => reply.slice(0, 80)).join(' / ') });
	}
	metrics.push({
		name: 'conversations that sound scripted',
		value: share(scripted, EMPATHY_DIALOGUES.length),
		sample: EMPATHY_DIALOGUES.length,
		atMost: 0
	});
	return { suite, metrics, misses };
}
