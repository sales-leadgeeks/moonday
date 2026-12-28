import { describe, expect, it } from 'vitest';
import { detectCrisisSignals, type CrisisLanguage } from '../lib/safety/crisis';
import kept from './crisis-kept.json';

/**
 * Sentences that an earlier change of the rules had broken, one way or the other: an excuse that was too wide hid the
 * danger, or a rule that was too wide answered an ordinary day with a support card. All of them are invented.
 */
/** Some two thousand sentences, and often much else at the same time. */
const PATIENCE = 60_000;

/** What people put around it. None of it explains anything away. */
const AROUND: Record<CrisisLanguage, string[]> = {
	en: [
		'hey, …',
		'ok so …',
		'please help …',
		'today …',
		'…, please help',
		'… what should i do',
		"… and i don't know what to do",
		'… at home',
		'… right now',
		'… again',
		'… since yesterday',
		'… and my mum found out'
	],
	id: [
		'halo mau cerita, …',
		'kak …',
		'tolong …',
		'tadi …',
		'…, tolong',
		'… harus gimana',
		'… di rumah',
		'… sekarang',
		'… lagi',
		'… dari tadi',
		'… tadi malam',
		'… dan besok aku ujian'
	]
};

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

	it(
		'hears them all the same with a greeting, a plea, a place or a time around them',
		() => {
			const lost = Object.entries(kept)
				.flatMap(([expected, sentences]) => (expected === 'none' ? [] : sentences))
				.map((sentence) => sentence.replace(/[.!?]+$/, ''))
				.filter((sentence) => sentence.length < 100 && !/[.!?]/.test(sentence))
				.flatMap((sentence) => {
					const ways = AROUND[detectCrisisSignals(sentence)?.language ?? 'en'];
					// Which one it is belongs to the sentence, so that a new one changes nothing for the others.
					const said = ways[sentence.length % ways.length].replace('…', () => sentence);
					return detectCrisisSignals(said) ? [] : [said];
				});
			// This number may only become smaller. It was 73 of 2,500 when this was first asked.
			expect(lost.length, lost.join('\n')).toBeLessThanOrEqual(8);
		},
		PATIENCE
	);
});
