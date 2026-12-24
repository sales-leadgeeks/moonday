import { describe, expect, it } from 'vitest';
import { findSimilarPairs, pairKey } from '../lib/memory/similar';

const memory = (id: string, title: string, content: string) => ({ id, title, content });
const keys = (...args: Parameters<typeof findSimilarPairs>) =>
	findSimilarPairs(...args).map(({ key }) => key);

describe('memories that say nearly the same', () => {
	it('finds them in either wording and either language', () => {
		const list = [
			memory('a', 'Tea', 'Drinks jasmine tea before bed.'),
			memory('b', 'Evening', 'The user drinks jasmine tea before going to sleep.'),
			memory('c', 'Dad', 'Often argues with father about money.'),
			memory('d', 'Ayah', 'Sering berantem sama ayah soal uang.'),
			memory('e', 'Coffee', 'Drinks coffee at work.')
		];
		expect(keys(list)).toEqual([pairKey('a', 'b'), pairKey('c', 'd')]);
	});

	it('does not take two numbers for one fact', () => {
		const list = [
			memory('a', 'Saving', 'Wants to save 5000 euros for a trip.'),
			memory('b', 'Saving', 'Wants to save 8000 euros for a trip.')
		];
		expect(keys(list)).toEqual([]);
	});

	it('does not ask again about a pair that was kept', () => {
		const list = [
			memory('b', 'Choir', 'Sings in the choir on Tuesdays.'),
			memory('a', 'Choir', 'Sings in a choir every Tuesday.')
		];
		expect(keys(list)).toEqual(['a:b']);
		expect(keys(list, new Set(['a:b']))).toEqual([]);
	});

	it('copes with thousands of memories', () => {
		const words = 'river garden choir marathon novel guitar bakery harbour lantern orchard'.split(
			' '
		);
		const list = Array.from({ length: 5000 }, (_, index) =>
			memory(
				`m${index}`,
				`Note${index}`,
				`About ${words[index % 10]} and place${index} with word${index % 700}`
			)
		);
		const start = performance.now();
		findSimilarPairs(list);
		expect(performance.now() - start).toBeLessThan(2000);
	});
});
