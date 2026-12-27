import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { detectCrisisSignals } from '../lib/safety/crisis';
import { EN } from '../lib/safety/en';
import { ID } from '../lib/safety/id';
import type { Rule } from '../lib/safety/rule';
import { inOneSpelling, SPELLINGS } from '../lib/safety/spelling';

/** Whole words of a pattern, not the "tak" of "tak(e|ing)" and not a sign of the notation. */
const wordsIn = (pattern: string) =>
	pattern.replace(/\\[a-zA-Z]/g, ' \\ ').match(/(?<![a-z'])[a-z]+(?![a-z(])/g) ?? [];

/** What stands between bars outside of every bracket. */
function waysOf(source: string): string[] {
	const ways = [''];
	let depth = 0;
	for (const [sign] of source.matchAll(/\\.|\[[^\]]*\]|[^]/g)) {
		if (sign === '(') depth++;
		if (sign === ')') depth--;
		if (sign === '|' && depth === 0) ways.push('');
		else ways[ways.length - 1] += sign;
	}
	return ways;
}

describe('one spelling for each word', () => {
	it('is never read as a word that is itself read as another', () => {
		expect(Object.values(SPELLINGS).filter((word) => word in SPELLINGS)).toEqual([]);
	});

	/** After reading there is no "gw" left, so a rule that asks for one is a rule that sleeps. */
	it.each([EN, ID])('is the only one the rules ask for ($language)', (rules) => {
		const asked = Object.values(rules)
			.filter((kind): kind is Rule[] => typeof kind !== 'string')
			.flat()
			.flatMap((rule) => [
				rule.when[0],
				...rule.unless.slice(0, 1),
				...rule.unlessAnywhere.slice(0, 1)
			])
			.flatMap((pattern) => wordsIn(pattern.source));
		expect(asked.length).toBeGreaterThan(1000);
		expect([...new Set(asked.filter((word) => word in SPELLINGS))]).toEqual([]);
	});

	/** A way joined by the wrong sign would begin in the middle of one: "ate" in "update". */
	it.each([EN, ID])('stands at the beginning of each way of a rule ($language)', (rules) => {
		const beginInside = Object.values(rules)
			.filter((kind): kind is Rule[] => typeof kind !== 'string')
			.flat()
			.flatMap((rule) => [
				rule.when[0],
				...rule.unless.slice(0, 1),
				...rule.unlessAnywhere.slice(0, 1)
			])
			.flatMap(({ source }) => waysOf(source))
			.filter((way) => !/^(?:\(\?:)*(?:\\b|\^|\(\?<|'s )/.test(way));
		expect(beginInside).toEqual([]);
	});

	it('leaves other words alone', () => {
		const text = 'Gas and gain, a gin, sms me. The kids sing.';
		expect(inOneSpelling(text)).toBe(text);
	});

	it.each([
		['gw pengin mati', 'self'],
		['gue kepengen mati', 'self'],
		['saya ingin mati', 'self'],
		['gua udh gk pgn idup lg', 'self'],
		['sy tdk ingin hidup lagi', 'self'],
		['nyokap mukul gue', 'threatened'],
		['ibuk memukul saya', 'threatened'],
		['bokapku nampar gw', 'threatened'],
		['ayahnya mencekik saya', 'threatened'],
		['cowo gw ngancam mau bunuh gw', 'threatened'],
		['temenku kepingin mati', 'someone'],
		['my mother hits me', 'threatened'],
		['my stepfather hits me', 'threatened'],
		['mommy chokes me', 'threatened'],
		['i wanna die', 'self'],
		['im gonna kill myself', 'self'],
		['someone is hitting me', 'threatened'],
		['i am terrified of my hubby', 'threatened'],
		['my children say they want to die', 'someone'],
		['my husband left me want to die', 'self'],
		['i took 16g of paracetamol', 'self'],
		['aku minum 10g parasetamol', 'self']
	])('%s: %s', (text, category) => {
		expect(detectCrisisSignals(text)?.category).toBe(category);
	});
});

describe('the files of the rules', () => {
	const folder = join(import.meta.dirname, '../lib/safety');
	const files = ['en', 'id'].flatMap((language) =>
		readdirSync(join(folder, language)).map((name) => join(language, name))
	);

	/** A list with the same word twice was two spellings before, and only costs the browser time. */
	it.each(files)('names nothing twice in one list: %s', (file) => {
		const lists =
			readFileSync(join(folder, file), 'utf8').match(/\((?:[a-z][a-z' ]*\|)+[a-z][a-z' ]*\)/g) ??
			[];
		const twice = lists.filter((list) => {
			const words = list.slice(1, -1).split('|');
			return new Set(words).size < words.length;
		});
		expect(twice).toEqual([]);
	});
});
