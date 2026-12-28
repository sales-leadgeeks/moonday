import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { patternWords } from '../lib/journal/pattern-words';
import {
	dayPart,
	DAYS_NEEDED,
	findPatterns,
	type MoodPoint
} from '../lib/server/insights/patterns';
import { loadPatterns } from '../lib/server/insights/load';
import { closeDatabase, db } from '../lib/server/db/client';
import {
	dismissPattern,
	listDismissedPatterns,
	restorePattern
} from '../lib/server/db/queries/patterns';
import { createUser } from '../lib/server/db/queries/users';
import { conversations, messages, moodLogs, dismissedPatterns } from '../lib/server/db/schema';
import { addDays } from '../lib/time/day';
import { databaseAvailable } from './helpers/database';

/** A Thursday. */
const START = '2026-01-01';
/** Ups and downs that mean nothing, the same in every run. */
function chance(seed: number) {
	let state = seed;
	return () => (state = (state * 48271) % 2147483647) / 2147483647;
}
const wobble = (random: () => number) => Math.round((random() + random() + random() - 1.5) * 2);
const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();

const days = (
	count: number,
	point: (day: string, index: number) => Partial<MoodPoint> = () => ({}),
	random = chance(42)
) =>
	Array.from({ length: count }, (_, index): MoodPoint => {
		const day = addDays(START, index);
		return { day, hour: 12, score: wobble(random), text: '', ...point(day, index) };
	});
const keys = async (points: MoodPoint[], dismissed?: Set<string>) =>
	(await findPatterns(points, dismissed)).insights.map(({ key }) => key);

describe('what may be a pattern', () => {
	it('says nothing before there is a usual to compare with', async () => {
		const report = await findPatterns(days(DAYS_NEEDED - 1, () => ({ score: 4 })));
		expect(report).toEqual({ insights: [], daysSeen: DAYS_NEEDED - 1, daysNeeded: DAYS_NEEDED });
	});

	it('hardly ever takes luck for a pattern', async () => {
		const words =
			'garden cello river landlord deadline puppy market lantern harbour novel recipe bridge castle ticket camera lemon pepper velvet marble carpet candle ladder'.split(
				' '
			);
		const people = Array.from({ length: 200 }, async (_, person) => {
			const random = chance(person + 1);
			const life = days(70, () => ({
				hour: Math.floor(random() * 24),
				score: wobble(random) * 2,
				text: words.filter(() => random() < 0.12).join(' ')
			}));
			return (await keys(life)).length > 0;
		});
		const misled = (await Promise.all(people)).filter(Boolean).length;
		expect(misled).toBeLessThanOrEqual(200 * 0.05);
	});

	it('does not take a bad fortnight for what happened to be going on in it', async () => {
		const words = 'garden cello river landlord deadline puppy market lantern harbour novel'.split(
			' '
		);
		const people = Array.from({ length: 150 }, async (_, person) => {
			const random = chance(person + 1);
			const among = () => random() + random() + random() + random() - 2;
			let mood = 0;
			// Each topic is on the user's mind for about ten days at a time, whatever their mood.
			const present = words.map(() => random() < 0.15);
			const life = days(90, () => {
				mood = 0.7 * mood + among();
				words.forEach((_word, index) => {
					if (random() < 0.1) present[index] = random() < 0.15;
				});
				return {
					score: Math.max(-5, Math.min(5, mood * 2)),
					text: words.filter((_word, index) => present[index]).join(' ')
				};
			});
			return (await keys(life)).length > 0;
		});
		const misled = (await Promise.all(people)).filter(Boolean).length;
		expect(misled).toBeLessThanOrEqual(150 * 0.05);
	});

	it('finds a weekday that is heavier, with the days it rests on', async () => {
		const sundays = days(56, (day) => (weekday(day) === 0 ? { score: -3 } : {}));
		const [insight] = (await findPatterns(sundays)).insights;
		expect(insight).toMatchObject({
			key: 'weekday:0:heavier',
			weekday: 0,
			direction: 'heavier',
			days: 8,
			outOf: 8,
			average: -3
		});
		expect(insight.evidence).toHaveLength(8);
		expect(insight.evidence.every((day) => weekday(day) === 0)).toBe(true);
		expect(insight.evidence[0] > insight.evidence[7]).toBe(true);
	});

	it('finds something the user keeps writing about, in either language', async () => {
		const points = days(60, (_, index) =>
			index % 6 === 0
				? { score: 4, text: index % 12 === 0 ? 'Played the cello again' : 'Main cello sebentar' }
				: {}
		);
		expect((await findPatterns(points)).insights).toContainEqual(
			expect.objectContaining({ key: 'topic:cello:lighter', word: 'cello', outOf: 10 })
		);
	});

	it('does not take one loud day for many', async () => {
		const loud = Array.from({ length: 40 }, () => ({
			day: addDays(START, 5),
			hour: 12,
			score: -5,
			text: 'The deadline again'
		}));
		expect(await keys([...days(60), ...loud])).toEqual([]);
	});

	it('needs most of the days to agree', async () => {
		const mixed = days(60, (_, index) =>
			index % 6 === 0 ? { score: index % 12 === 0 ? 5 : -2, text: 'Choir rehearsal' } : {}
		);
		expect(await keys(mixed)).not.toContain('topic:choir:lighter');
	});

	it('never makes a topic of somebody being in danger', async () => {
		const points = days(60, (_, index) =>
			index % 6 === 0 ? { score: -5, text: 'I want to kill myself because of the landlord' } : {}
		);
		expect((await keys(points)).filter((key) => key.startsWith('topic'))).toEqual([]);
	});

	it('leaves out what the user said was not them', async () => {
		const sundays = days(56, (day) => (weekday(day) === 0 ? { score: -3 } : {}));
		expect(await keys(sundays, new Set(['weekday:0:heavier']))).not.toContain('weekday:0:heavier');
	});

	it('knows the parts of a day', async () => {
		expect([3, 8, 14, 19, 23].map(dayPart)).toEqual([
			'night',
			'morning',
			'afternoon',
			'evening',
			'night'
		]);
	});

	it('stays careful in its words, and names what it rests on', async () => {
		const facts = { days: 6, outOf: 7, average: -2, otherwise: 1, evidence: [], key: 'k' };
		for (const insight of [
			{ kind: 'weekday', weekday: 0, direction: 'heavier', ...facts },
			{ kind: 'daypart', part: 'evening', direction: 'lighter', ...facts },
			{ kind: 'topic', word: 'cello', direction: 'lighter', ...facts }
		] as const) {
			const { claim, basis, memory } = patternWords(insight);
			expect(claim).toMatch(/might/);
			expect(claim).not.toMatch(/because|causes?|always|never|depress|disorder/i);
			expect(basis).toContain('6');
			expect(basis).toContain('7');
			expect(memory.content).toMatch(/\b(?:me|my)\b/i);
		}
		expect(
			patternWords({ kind: 'weekday', weekday: 0, direction: 'heavier', ...facts }).claim
		).toBe('Sundays might be a little heavier for you.');
	});
});

describe.skipIf(!databaseAvailable)('patterns from what is stored', () => {
	let userId: string;
	const at = (daysAgo: number, time = '12:00') => {
		const day = addDays(new Date().toISOString().slice(0, 10), -daysAgo);
		return new Date(`${day}T${time}:00Z`);
	};

	beforeAll(async () => {
		({ id: userId } = await createUser({ displayName: 'Patterns' }));
		const random = chance(42);
		await db.insert(moodLogs).values(
			Array.from({ length: 40 }, (_, index) => ({
				userId,
				moodLabel: 'neutral',
				moodScore: index % 5 === 0 ? 4 : wobble(random),
				note: index % 5 === 0 ? 'Some time in the garden' : null,
				createdAt: at(index + 1)
			}))
		);
		const [conversation] = await db
			.insert(conversations)
			.values({ userId, title: 'Evenings' })
			.returning();
		await db.insert(messages).values([
			{
				conversationId: conversation.id,
				role: 'user',
				content: 'The garden, but nobody knows how it felt',
				moodScore: -5,
				emotionConfidence: 0.3,
				createdAt: at(2)
			},
			{
				conversationId: conversation.id,
				role: 'user',
				content: 'Long ago',
				moodScore: -5,
				emotionConfidence: 0.9,
				createdAt: at(200)
			}
		]);
	});
	afterAll(() => closeDatabase());

	it('uses check-ins and messages of the last three months whose tone was clear', async () => {
		const report = await loadPatterns(userId, 'UTC');
		expect(report.daysSeen).toBe(40);
		expect(report.insights).toContainEqual(
			expect.objectContaining({ key: 'topic:garden:lighter', days: 8, outOf: 8, average: 4 })
		);
	});

	it('keeps a dismissed pattern away until that is taken back', async () => {
		const { id } = await dismissPattern(userId, 'topic:garden:lighter');
		expect((await dismissPattern(userId, 'topic:garden:lighter')).id).toBe(id);
		expect(await listDismissedPatterns(userId)).toHaveLength(1);
		const after = await loadPatterns(userId, 'UTC');
		expect(after.insights.map(({ key }) => key)).not.toContain('topic:garden:lighter');
		// Two devices, or a backup, may have said it as well.
		await db.insert(dismissedPatterns).values({ userId, pattern: 'topic:garden:lighter' });
		expect(await restorePattern(userId, id)).toBe(true);
		expect(await listDismissedPatterns(userId)).toEqual([]);
		expect(await restorePattern(userId, id)).toBe(false);
		const again = await loadPatterns(userId, 'UTC');
		expect(again.insights.map(({ key }) => key)).toContain('topic:garden:lighter');
	});
});
