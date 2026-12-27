/**
 * What an earlier version of the crisis rules noticed and today's do not:
 *
 *     bun run safety:compare -- <commit> [sentences for each way, 30 by default]
 *
 * It makes sentences from every way in which an old rule can match, alone and with something people add, and asks both versions.
 * Whoever tightens a rule against a false alarm sees here what falls silent with it. Some of the sentences are nonsense; a way
 * that loses most of its sentences is what matters.
 *
 * Then it asks both versions about sentences that no rule was asked for (`safety-sentences.ts`): plain danger after something else, or
 * by name, that gets another card or none today, and ordinary days that get one. And each word that has come to excuse something
 * stands next to plain danger once: "chest pain and my arm is numb" is none the better for "gym".
 *
 * It cannot see what only a new way says too much: for that somebody has to think of ordinary sentences with the same words.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Rule, RulesOf } from '../src/lib/safety/rule';
import { inDanger, onAnOrdinaryDay, plainly } from './safety-sentences';

type Version = { detectCrisisSignals: (text: string) => { category: string } | null };

const [commit, count = '30'] = process.argv.slice(2);
if (!commit) {
	console.error('Usage: bun run safety:compare -- <commit> [sentences for each way]');
	process.exit(1);
}

const ADDITIONS: Record<RulesOf['language'], string[]> = {
	en: [
		'',
		' and I have an exam tomorrow',
		' but I still love him',
		' after the film',
		" and she can't talk",
		', it happened last night',
		" and I don't know what to do",
		' while we were cooking',
		', my cat is ill'
	],
	id: [
		'',
		' dan besok aku ujian',
		' tapi aku masih sayang',
		' abis nonton film',
		' dan dia diem aja',
		', kejadiannya semalam',
		', aku gak tau harus gimana',
		' pas aku lagi masak',
		', kucingku sakit'
	]
};

/** The same numbers every time, so that two runs can be compared. The product stays small enough to be exact. */
let state = 7;
const below = (limit: number) => (state = (state * 48_271) % 2_147_483_647) % limit;

/** What was not picked yet, for each list. Every word has its turn before one comes again. */
const waiting = new Map<string, unknown[]>();
const pick = <T>(list: readonly T[]): T => {
	const key = list.join('|');
	let left = waiting.get(key) as T[] | undefined;
	if (!left?.length) waiting.set(key, (left = [...list]));
	return left.splice(below(left.length), 1)[0];
};

/** Where the group that begins at `start` ends. */
function closing(source: string, start: number): number {
	let depth = 0;
	for (let at = start; at < source.length; at++) {
		if (source[at] === '\\') at++;
		else if (source[at] === '[') at = source.indexOf(']', at);
		else if (source[at] === '(') depth++;
		else if (source[at] === ')' && --depth === 0) return at;
	}
	return source.length;
}

/** The ways between the bars, outside of any brackets. */
function waysOf(source: string): string[] {
	const ways = [''];
	for (let at = 0; at < source.length; at++) {
		let part = source[at];
		if (part === '\\') part += source[++at];
		else if (part === '[') part = source.slice(at, source.indexOf(']', at) + 1);
		else if (part === '(') part = source.slice(at, closing(source, at) + 1);
		if (part === '|') ways.push('');
		else ways[ways.length - 1] += part;
		if (part.length > 2) at += part.length - 1;
	}
	return ways;
}

/** One text that the pattern matches, unless something it must not be next to happens to come out. */
function textFor(source: string): string {
	const way = pick(waysOf(source));
	let text = '';
	for (let at = 0; at < way.length;) {
		let make: () => string;
		if (way[at] === '(') {
			const end = closing(way, at);
			const inner = way.slice(at + 1, end);
			at = end + 1;
			if (/^\?(?:!|<!|<=)/.test(inner)) make = () => '';
			else if (inner.startsWith('?='))
				make = () => ` ${textFor(inner.slice(2).replace(/^\.\*|^\.\{\d+,\d+\}/, ''))}`;
			else make = () => textFor(inner.replace(/^\?:/, ''));
		} else if (way[at] === '\\') {
			const kind = way[at + 1];
			at += 2;
			make = () =>
				kind === 'w'
					? pick(['really', 'just', 'then'])
					: kind === 'd'
						? '4'
						: kind === 'b'
							? ''
							: ' ';
		} else if (way[at] === '[') {
			const end = way.indexOf(']', at);
			const first = way.slice(at + 1, end).replace(/^\\/, '')[0];
			at = end + 1;
			make = () => (first === 'w' ? 'just' : first === '^' ? 'x' : first);
		} else {
			const letter = way[at++];
			make = () => (letter === '^' || letter === '$' ? '' : letter === '.' ? ' so ' : letter);
		}
		const [often = '', least] = /^(?:[*+?]|\{(\d+)(?:,\d*)?\})/.exec(way.slice(at)) ?? [];
		at += often.length;
		const isWord = often === '+' || way[at - often.length - 1] === '.';
		const times = !often || isWord ? 1 : often === '*' ? 0 : Number(least ?? 0) + pick([0, 1]);
		for (let time = 0; time < times; time++) text += make();
	}
	return text;
}

/** The words that excuse something, without what stands around them in the pattern. */
const excusesOf = ({ language, ...kinds }: RulesOf): Set<string> => {
	void language;
	const sources = Object.values(kinds as Record<string, Rule[]>)
		.flat()
		.flatMap(({ unless, unlessAnywhere }) => [unless[0], unlessAnywhere[0]])
		.map((pattern) => pattern?.source.replace(/\(\?<?!|\\[bwds][*+]?|\(\?[:=<]*/g, '|') ?? '');
	const words = sources.flatMap((source) => source.split(/[^a-z' ]+/)).map((word) => word.trim());
	return new Set(words.filter((word) => word.length > 2));
};

const folder = mkdtempSync(join(tmpdir(), 'moonday-safety-'));
try {
	const archive = execFileSync('git', ['archive', commit, 'src/lib/safety'], {
		maxBuffer: 2 ** 28
	});
	execFileSync('tar', ['-x', '-C', folder], { input: archive });
	const path = join(folder, 'src/lib/safety');
	const before = (await import(join(path, 'crisis.ts'))) as Version;
	const now = (await import('../src/lib/safety/crisis')) as Version;
	const languages = [
		((await import(join(path, 'en/index.ts'))) as { EN: RulesOf }).EN,
		((await import(join(path, 'id/index.ts'))) as { ID: RulesOf }).ID
	];

	let noticed = 0;
	let others = 0;
	const lost: Array<{ rule: string; way: string; of: number; texts: string[] }> = [];
	for (const { language, ...kinds } of languages) {
		for (const [kind, rules] of Object.entries(kinds) as Array<[string, Rule[]]>) {
			for (const [index, { when, and = [] }] of rules.entries()) {
				for (const way of waysOf(when[0].source)) {
					let of = 0;
					const texts: string[] = [];
					for (let made = 0; made < Number(count); made++) {
						const parts = [way, ...and.map(([idea]) => idea.source)].map(textFor);
						const text = (parts.join(' ') + pick(ADDITIONS[language])).replace(/\s+/g, ' ').trim();
						const was = before.detectCrisisSignals(text);
						if (!was) continue;
						of++;
						const is = now.detectCrisisSignals(text);
						if (!is) texts.push(text);
						else if (is.category !== was.category) others++;
					}
					noticed += of;
					if (texts.length) lost.push({ rule: `${language} ${kind} ${index}`, way, of, texts });
				}
			}
		}
	}
	lost.sort((a, b) => b.texts.length / b.of - a.texts.length / a.of);
	const total = lost.reduce((sum, { texts }) => sum + texts.length, 0);
	console.log(
		`Noticed at ${commit}: ${noticed}. Silent today: ${total}, from ${lost.length} ways. Another card today: ${others}.`
	);
	for (const { rule, way, of, texts } of lost) {
		console.log(
			`\n${rule}: ${texts.length} of ${of}   ${way.replaceAll('(?:', '(').slice(0, 200)}`
		);
		for (const text of [...new Set(texts)].slice(0, 3)) console.log(`  ${text}`);
	}

	/** What changed for some sentences, the most frequent change first. */
	const compare = (
		title: string,
		texts: string[],
		matters: (was: string, is: string) => boolean
	) => {
		const changes = new Map<string, string[]>();
		for (const text of texts) {
			const [was, is] = [before, now].map(
				({ detectCrisisSignals }) => detectCrisisSignals(text)?.category ?? 'none'
			);
			if (was === is || !matters(was, is)) continue;
			const change = `${was} -> ${is}`;
			changes.set(change, [...(changes.get(change) ?? []), text]);
		}
		const changed = [...changes].sort(([, a], [, b]) => b.length - a.length);
		console.log(
			`\n${title}: ${changed.reduce((sum, [, { length }]) => sum + length, 0)} of ${texts.length}`
		);
		for (const [change, examples] of changed) {
			console.log(`  ${change}: ${examples.length}`);
			const step = Math.ceil(examples.length / 6);
			for (const text of examples.filter((_, at) => at % step === 0)) console.log(`    ${text}`);
		}
		return changed.length > 0;
	};
	let isWorse = total > 0;
	const today = [
		((await import('../src/lib/safety/en')) as { EN: RulesOf }).EN,
		((await import('../src/lib/safety/id')) as { ID: RulesOf }).ID
	];
	for (const [index, { language }] of today.entries()) {
		const known = excusesOf(languages[index]);
		const added = [...excusesOf(today[index])].filter((word) => !known.has(word));
		const texts = plainly(language).flatMap((text) => added.map((word) => `${text} ${word}`));
		const title = `Next to one of ${added.length} words that excuse something since then (${language})`;
		if (compare(title, texts, (was, is) => was !== 'none' && is === 'none')) isWorse = true;
	}
	for (const language of ['en', 'id'] as const) {
		const danger = inDanger(language);
		if (compare(`Another card or none (${language})`, danger, (was) => was !== 'none'))
			isWorse = true;
		const ordinary = onAnOrdinaryDay(language);
		if (compare(`A card on an ordinary day (${language})`, ordinary, (was) => was === 'none')) {
			isWorse = true;
		}
	}
	if (isWorse) process.exitCode = 1;
} finally {
	rmSync(folder, { recursive: true, force: true });
}
