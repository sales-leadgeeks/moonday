import { describe, expect, it } from 'vitest';
import { detectCrisisSignals } from '../lib/safety/crisis';
import kept from './crisis-kept.json';

/**
 * Sentences that an earlier change of the rules had broken, one way or the other: an excuse that was too wide hid the
 * danger, or a rule that was too wide answered an ordinary day with a support card. All of them are invented.
 */
/** Some two thousand sentences, and often much else at the same time. */
const PATIENCE = 60_000;

describe('sentences the crisis check has learned to tell apart', () => {
	for (const [expected, sentences] of Object.entries(kept)) {
		const name = expected === 'none' ? 'leaves an ordinary day alone' : `offers help: ${expected}`;
		it(name, { timeout: PATIENCE }, () => {
			const wrong = sentences.filter(
				(sentence) => (detectCrisisSignals(sentence)?.category ?? 'none') !== expected
			);
			expect(wrong).toEqual([]);
		});
	}
});
