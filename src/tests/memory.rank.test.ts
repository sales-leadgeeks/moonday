import { describe, expect, it } from 'vitest';
import { freshness, rankMemory, type MemoryToRank } from '../lib/server/memory/rank';

const NOW = Date.parse('2026-07-10T00:00:00Z');
const daysAgo = (days: number) => new Date(NOW - days * 24 * 60 * 60 * 1000);

const memory = (changes: Partial<MemoryToRank> = {}): MemoryToRank => ({
	id: 'memory',
	importance: 5,
	confidence: 0.9,
	createdAt: daysAgo(0),
	updatedAt: daysAgo(0),
	lastReferencedAt: null,
	...changes
});
const old = (days: number) => ({ createdAt: daysAgo(days), updatedAt: daysAgo(days) });

describe('how fresh a memory is', () => {
	it('is 1 when it is new and halves every 60 days', () => {
		expect(freshness(memory(), NOW)).toBe(1);
		expect(freshness(memory(old(60)), NOW)).toBeCloseTo(0.5);
		expect(freshness(memory(old(120)), NOW)).toBeCloseTo(0.25);
	});

	it('starts again when the memory is used or changed', () => {
		expect(freshness(memory({ ...old(300), lastReferencedAt: daysAgo(0) }), NOW)).toBe(1);
		expect(freshness(memory({ ...old(300), updatedAt: daysAgo(60) }), NOW)).toBeCloseTo(0.5);
	});

	it('treats a clock that runs ahead as now', () => {
		expect(freshness(memory(old(-3)), NOW)).toBe(1);
	});
});

describe('how memories are ordered', () => {
	const score = (changes: Partial<MemoryToRank>, relevance = 0.8) =>
		rankMemory(memory(changes), relevance, NOW);

	it('lets an old, unused memory lose against a newer one that fits as well', () => {
		expect(score(old(365))).toBeLessThan(score({}));
	});

	it('prefers what is important and certain when both fit as well', () => {
		expect(score({ importance: 10 })).toBeGreaterThan(score({ importance: 1 }));
		expect(score({ confidence: 1 })).toBeGreaterThan(score({ confidence: 0.7 }));
	});

	it('never lets importance and age outweigh what the message is about', () => {
		const fitting = score({ ...old(3650), importance: 1, confidence: 0.7 }, 1);
		expect(fitting).toBeGreaterThan(score({ importance: 10, confidence: 1 }, 0.5));
	});

	it('copes with values outside their range', () => {
		expect(score({ importance: 99, confidence: 7 })).toBe(score({ importance: 10, confidence: 1 }));
	});
});
