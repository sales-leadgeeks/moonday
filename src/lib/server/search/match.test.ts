import { describe, expect, it } from 'vitest';
import { containsAll, excerptOf, termsOf } from './match';

const marked = (text: string, query: string) => {
	const { excerpt, marks } = excerptOf(text, termsOf(query));
	return marks.map(([start, end]) => excerpt.slice(start, end));
};

describe('finding words', () => {
	it('does not care about case, accents or order', () => {
		expect(containsAll('Wir trafen uns im CAFÉ am Fluss', termsOf('fluss cafe'))).toBe(true);
		expect(containsAll('We met at the cafe', termsOf('café'))).toBe(true);
		expect(containsAll('We met at the cafe', termsOf('cafe river'))).toBe(false);
		expect(containsAll('anything', termsOf('   '))).toBe(false);
	});

	it('finds the beginning and the middle of a word, as people type them', () => {
		expect(containsAll('Aku menuliskannya kemarin', termsOf('nulis'))).toBe(true);
	});

	it('marks what was found in the text as it was written', () => {
		expect(marked('Ein Café, zwei Cafés', 'cafe')).toEqual(['Café', 'Café']);
		// Written with a separate accent, which disappears when accents do not count.
		expect(marked('Ein Cafe\u0301 am Fluss', 'cafe fluss')).toEqual(['Cafe\u0301', 'Fluss']);
		expect(marked('aaaa', 'aa')).toEqual(['aaaa']);
	});

	it('shows a short piece around the first find, in whole words', () => {
		const text = `${'before '.repeat(40)}the lantern ${'after '.repeat(60)}`;
		const { excerpt } = excerptOf(text, termsOf('lantern'));
		expect(excerpt).toMatch(/^…before .* the lantern after .*after…$/);
		expect(excerpt.length).toBeLessThan(190);
		expect(marked(text, 'lantern')).toEqual(['lantern']);
	});

	it('copes with one endless word and with nothing found', () => {
		const { excerpt, marks } = excerptOf(`${'x'.repeat(500)}needle${'y'.repeat(500)}`, ['needle']);
		expect(excerpt).toContain('needle');
		expect(marks).toHaveLength(1);
		expect(excerptOf('Only the title had it.', ['other'])).toEqual({
			excerpt: 'Only the title had it.',
			marks: []
		});
	});
});
