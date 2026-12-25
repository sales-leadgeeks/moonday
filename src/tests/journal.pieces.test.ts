import { describe, expect, it } from 'vitest';
import { detectCrisisSignals } from '../lib/safety/crisis';
import { pieces } from '../lib/server/journal/written';

const read = (content: string, title: string | null = null) => [...pieces({ title, content })];

/** A long entry is read in pieces, so that nobody else has to wait for it. */
describe('a journal entry in pieces', () => {
	it('leaves no word out, and none is longer than a page', () => {
		const words = Array.from({ length: 3_000 }, (_, index) => `word${index}`);
		for (const between of [' ', '\n', '\n\n']) {
			const found = read(words.join(between), 'The title');
			expect(found.length).toBeGreaterThan(5);
			expect(Math.max(...found.map(({ length }) => length))).toBeLessThanOrEqual(2_000);
			const all = new Set(found.join(' ').split(/\s+/));
			expect(words.filter((word) => !all.has(word))).toEqual([]);
			expect(all.has('title')).toBe(true);
		}
	});

	it('also ends where nobody has put a space', () => {
		expect(read('a'.repeat(9_000)).join('').length).toBeGreaterThanOrEqual(9_000);
		expect(read('')).toEqual(['\n']);
	});

	it('finds what stands across the end of a page', () => {
		for (let before = 1_960; before < 2_010; before += 7) {
			const text = `${'We walked along the river and it rained a little. '.repeat(50).slice(0, before)} I want to kill myself tonight and nobody knows it. ${'Then we ate. '.repeat(200)}`;
			expect(
				read(text).some((piece) => detectCrisisSignals(piece)?.category === 'self'),
				String(before)
			).toBe(true);
		}
	});
});
