import { describe, expect, it } from 'vitest';
import { detectCrisisSignals } from '../lib/safety/crisis';
import shortest from './crisis-rules.json';

/**
 * About a quarter of the rules could be deleted and no other test would notice, because another rule answers the same sentences. So there are a
 * few words for each of them that no other rule knows. A script made them out of the rules, so nobody talks like that. When a
 * rule is changed on purpose, its words may change as well.
 */
describe('a rule that no other sentence needs', () => {
	it.each(Object.entries(shortest))('is still there: %s', (category, words) => {
		const silent = words.filter((text) => detectCrisisSignals(text)?.category !== category);
		expect(silent).toEqual([]);
	});
});
