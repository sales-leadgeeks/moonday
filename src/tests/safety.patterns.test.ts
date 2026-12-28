import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { detectCrisisSignals } from '../lib/safety/crisis';
import { sentencesOf } from './helpers/patterns';

/**
 * Whole classes of plain sentences, one on each line: which card belongs to them, how many of its sentences get another one or none today, and the
 * pattern. That number may only become smaller. Two releases in a row had lost ways to say something, each time a few words out of a
 * long list, and no single sentence in the other tests had noticed.
 */
const MOST = 24;
const PATIENCE = 120_000;
const lines = readFileSync(new URL('./crisis-patterns.txt', import.meta.url), 'utf8')
	.split('\n')
	.filter((line) => line && !line.startsWith('#'))
	.map((line) => {
		const [cards, known, pattern] = line.split('\t');
		return { cards, known: Number(known), pattern };
	});

describe('whole classes of sentences', () => {
	for (const cards of new Set(lines.map((line) => line.cards))) {
		const name = cards === 'none' ? 'get no card on an ordinary day' : `get their card: ${cards}`;
		it(name, { timeout: PATIENCE }, () => {
			const worse = lines
				.filter((line) => line.cards === cards)
				.flatMap(({ known, pattern }) => {
					const wrong = sentencesOf(pattern, MOST).filter(
						(sentence) =>
							!cards.split('/').includes(detectCrisisSignals(sentence)?.category ?? 'none')
					);
					return wrong.length > known ? [{ pattern, known, wrong }] : [];
				});
			expect(worse).toEqual([]);
		});
	}
});
