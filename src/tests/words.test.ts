import { describe, expect, it } from 'vitest';
import { meaningfulWords, overlap, stem, subjectOf } from '../lib/text/words';
import { matchByWords } from '../lib/server/memory/match';

describe('what a text is about', () => {
	it('drops filler and keeps the subject, as the user wrote it', () => {
		expect(meaningfulWords('I really want to call my sister Lena today.')).toEqual([
			{ written: 'call', key: 'phone' },
			{ written: 'sister', key: 'sibling' },
			{ written: 'lena', key: 'lena' }
		]);
		expect(meaningfulWords('Aku lagi pengen banget minum kopi hari ini')).toEqual([
			{ written: 'minum', key: 'minum' },
			{ written: 'kopi', key: 'coffee' }
		]);
		expect(meaningfulWords('Thanks, see you tomorrow! Oke, makasih ya.')).toEqual([]);
	});

	it('brings forms of one word together, in both languages', () => {
		const pairs = [
			['peanuts', 'peanut'],
			['criticised', 'criticise'],
			['running', 'run'],
			['novelnya', 'novel'],
			['kucingku', 'kucing'],
			['ayah', 'father'],
			['begadang', 'sleep']
		];
		for (const [a, b] of pairs) expect([a, subjectOf(a)]).toEqual([a, subjectOf(b)]);
		// Short words are left alone.
		expect(stem('bus')).toBe('bus');
		expect(stem('ibu')).toBe('ibu');
	});

	it('measures how much two texts are about the same', () => {
		expect(overlap(subjectOf('Drinks jasmine tea'), subjectOf('jasmine tea, drinks'))).toBe(1);
		expect(overlap(subjectOf('jasmine tea'), subjectOf('green tea'))).toBeCloseTo(1 / 3);
		expect(overlap(subjectOf('tea'), subjectOf('marathon'))).toBe(0);
		expect(overlap(new Set(), new Set())).toBe(0);
	});
});

describe('matching a message with memories', () => {
	const memories = [
		{ title: 'Sister Lena', content: 'Lena is the sister they call first.' },
		{ title: 'Work', content: 'Works in an office near the harbour.' },
		{ title: 'Colleague Jo', content: 'Shares the office at work with Jo.' }
	];

	it('counts a word for as much as it tells memories apart, and names it', () => {
		const lena = matchByWords('Lena was here', memories).get(memories[0]);
		expect(lena).toEqual({ weight: 1, words: ['lena'] });
		const office = matchByWords('So much to do at the office', memories);
		expect(office.get(memories[1])!.weight).toBeLessThan(1);
		expect(office.has(memories[0])).toBe(false);
	});

	it('finds a memory in the other language', () => {
		expect([...matchByWords('Kangen kakakku', memories).keys()]).toEqual([memories[0]]);
	});

	it('leaves the memories as they are and copes with nothing to compare', () => {
		const copy = structuredClone(memories);
		expect(matchByWords('and so on', memories).size).toBe(0);
		expect(matchByWords('Lena', []).size).toBe(0);
		expect(memories).toEqual(copy);
	});
});
