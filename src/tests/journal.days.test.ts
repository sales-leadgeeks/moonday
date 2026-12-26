import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';

vi.hoisted(() => {
	process.env.MOONDAY_FAKE_AI = '1';
});

import { aiRouter } from '../lib/server/ai/router';
import { eq } from 'drizzle-orm';
import { loadDailyContinuity } from '../lib/server/continuity/load';
import { closeDatabase, db } from '../lib/server/db/client';
import { createMemory } from '../lib/server/db/queries/memories';
import { reflectOnDay } from '../lib/server/journal/daily';
import { loadWeeklySources } from '../lib/server/journal/weekly-sources';
import { dayIn as dayOf } from '../lib/time/day';
import { branchConversation, createConversation } from '../lib/server/db/queries/conversations';
import { saveDailyReflection } from '../lib/server/db/queries/reflections';
import { getOrCreateLocalUser } from '../lib/server/db/queries/users';
import { conversations, journalEntries, messages, moodLogs, users } from '../lib/server/db/schema';
import { resetRateLimits } from '../lib/server/rateLimiter';
import type { CalendarDay, JournalDay, JournalEntry } from '../lib/types/journal';
import { GET as getCalendar } from '../routes/api/journal/calendar/+server';
import { GET as getDay } from '../routes/api/journal/days/[day]/+server';
import { GET as getEntry } from '../routes/api/journal/entries/[id]/+server';
import { POST as reflect } from '../routes/api/reflections/+server';

describe.skipIf(!databaseAvailable)('the days of the journal', () => {
	let userId: string;
	beforeAll(async () => {
		await db.delete(users);
		({ id: userId } = await getOrCreateLocalUser());
	});
	beforeEach(async () => {
		vi.restoreAllMocks();
		resetRateLimits();
		await db.delete(conversations);
		await db.delete(moodLogs);
		await db.delete(journalEntries);
	});
	afterAll(async () => {
		await db.delete(users);
		await closeDatabase();
	});

	const dayIn = async (day: string, timeZone: string) => {
		const query = `?timeZone=${encodeURIComponent(timeZone)}`;
		const response = await getDay(
			apiEvent('GET', `/api/journal/days/${day}${query}`, undefined, { params: { day } })
		);
		expect(response.status).toBe(200);
		return (await response.json()) as JournalDay;
	};
	const monthIn = async (month: string, timeZone: string) => {
		const query = `?month=${month}&timeZone=${encodeURIComponent(timeZone)}`;
		const response = await getCalendar(apiEvent('GET', `/api/journal/calendar${query}`));
		return ((await response.json()) as { days: CalendarDay[] }).days;
	};
	const checkIn = (at: string, moodLabel: string, moodScore: number) =>
		db
			.insert(moodLogs)
			.values({ userId, moodLabel, moodScore, createdAt: new Date(at) })
			.returning()
			.then(([log]) => log);
	const write = (day: string, more: Partial<typeof journalEntries.$inferInsert> = {}) =>
		db
			.insert(journalEntries)
			.values({ userId, kind: 'free', day, content: 'Rain on the roof.', ...more })
			.returning()
			.then(([entry]) => entry);

	it('counts what a branch has copied once, also when the original is deleted', async () => {
		const [original] = await db
			.insert(conversations)
			.values({ userId, title: 'First', createdAt: new Date('2026-06-02T08:00:00Z') })
			.returning();
		const [said] = await db
			.insert(messages)
			.values({
				conversationId: original.id,
				role: 'user',
				content: 'Only here',
				createdAt: new Date('2026-06-02T09:00:00Z')
			})
			.returning();
		const countOf = async () => {
			const { conversations: talks } = await dayIn('2026-06-02', 'UTC');
			return talks.map(({ id, count }) => [id, count]);
		};
		const first = (await branchConversation(userId, original.id, said.id))!.conversation.id;
		await branchConversation(userId, original.id, said.id);
		expect(await countOf()).toEqual([[original.id, 1]]);
		await db.delete(conversations).where(eq(conversations.id, original.id));
		// The older of the two copies stands for it now.
		expect(await countOf()).toEqual([[first, 1]]);
	});

	it('a day may have 25 hours, when the clocks are set back', async () => {
		// In Berlin 25 October 2026 begins at 22:00 and ends at 23:00 in Greenwich.
		const first = await checkIn('2026-10-24T22:05:00Z', 'calm', 1);
		const last = await checkIn('2026-10-25T22:30:00Z', 'tired', -1);
		await checkIn('2026-10-25T23:05:00Z', 'sad', -2);
		const day = await dayIn('2026-10-25', 'Europe/Berlin');
		expect(day.checkIns.map(({ id }) => id)).toEqual([first.id, last.id]);
	});

	it('puts everything from one day together, and the day ends at the user’s midnight', async () => {
		// Half past midnight in Jakarta is still the evening before in UTC.
		const late = await checkIn('2026-05-03T17:30:00Z', 'tired', -1);
		const early = await checkIn('2026-05-04T01:00:00Z', 'calm', 2);
		await checkIn('2026-05-04T17:00:00Z', 'sad', -3);
		const [conversation] = await db
			.insert(conversations)
			.values({ userId, title: 'About rain', createdAt: new Date('2026-05-03T16:00:00Z') })
			.returning();
		const said = (role: string, content: string, at: string) =>
			({ conversationId: conversation.id, role, content, createdAt: new Date(at) }) as const;
		const [, first] = await db
			.insert(messages)
			.values([
				said('user', 'The evening before', '2026-05-03T16:59:00Z'),
				said('user', 'After midnight', '2026-05-03T17:00:00Z'),
				said('assistant', 'A reply', '2026-05-03T17:01:00Z'),
				said('user', 'Again', '2026-05-04T03:00:00Z')
			])
			.returning();
		const entry = await write('2026-05-04', { moodLogId: early.id });
		await write('2026-05-03');

		const day = await dayIn('2026-05-04', 'Asia/Jakarta');
		expect(day.checkIns.map(({ id }) => id)).toEqual([late.id, early.id]);
		expect(day.conversations).toEqual([
			{ id: conversation.id, title: 'About rain', messageId: first.id, count: 2 }
		]);
		expect(day.entries).toHaveLength(1);
		expect(day.entries[0]).toMatchObject({
			id: entry.id,
			mood: { label: 'calm', score: 2 },
			conversation: null
		});
		expect(day.reflection).toBeNull();

		const inUtc = await dayIn('2026-05-04', 'UTC');
		expect(inUtc.checkIns.map(({ moodLabel }) => moodLabel)).toEqual(['calm', 'sad']);
	});

	it('shows in a month only the days that hold something, without any words', async () => {
		await checkIn('2026-02-28T20:00:00Z', 'happy', 4); // 1 March in Jakarta
		await checkIn('2026-03-10T03:00:00Z', 'calm', 2);
		await checkIn('2026-03-10T04:00:00Z', 'calm', 1);
		await checkIn('2026-03-10T05:00:00Z', 'sad', -2);
		await checkIn('2026-03-31T17:00:00Z', 'sad', -4); // 1 April in Jakarta
		await write('2026-03-31', { content: 'SECRETWORDS' });
		await write('2026-03-31');
		await write('2026-04-01');
		await saveDailyReflection({ userId, date: '2026-03-12', moodSummary: 'SECRETWORDS' });
		const [talk] = await db
			.insert(conversations)
			.values({ userId, createdAt: new Date('2026-03-19T17:59:00Z') })
			.returning();
		await db.insert(messages).values({
			conversationId: talk.id,
			role: 'user',
			content: 'SECRETWORDS',
			createdAt: new Date('2026-03-19T18:00:00Z') // the 20th in Jakarta
		});

		const days = await monthIn('2026-03', 'Asia/Jakarta');
		expect(JSON.stringify(days)).not.toContain('SECRETWORDS');
		const nothing = {
			mood: null,
			feeling: null,
			checkIns: 0,
			entries: 0,
			talked: false,
			reflected: false
		};
		expect(days).toEqual([
			{ ...nothing, day: '2026-03-01', mood: 4, feeling: 'happy', checkIns: 1 },
			{ ...nothing, day: '2026-03-10', mood: 0.3, feeling: 'calm', checkIns: 3 },
			{ ...nothing, day: '2026-03-12', reflected: true },
			{ ...nothing, day: '2026-03-20', talked: true },
			{ ...nothing, day: '2026-03-31', entries: 2 }
		]);
		// February and December know how long they are.
		expect((await monthIn('2026-02', 'UTC')).map(({ day }) => day)).toEqual(['2026-02-28']);
		expect(await monthIn('2026-12', 'UTC')).toEqual([]);
	});

	it('reads one entry with what it points at', async () => {
		const conversation = await createConversation({ userId, title: 'About rain' });
		const entry = await write('2026-05-04', { conversationId: conversation.id });
		const read = async (id: string) =>
			getEntry(apiEvent('GET', `/api/journal/entries/${id}`, undefined, { params: { id } }));
		expect((await (await read(entry.id)).json()) as JournalEntry).toMatchObject({
			id: entry.id,
			conversation: { id: conversation.id, title: 'About rain' },
			mood: null
		});
		expect((await read(crypto.randomUUID())).status).toBe(404);
	});

	it('reflects on the user’s day, and never shows an AI service what is in the journal', async () => {
		await checkIn('2026-05-03T17:30:00Z', 'tired', -1);
		await checkIn('2026-05-03T16:30:00Z', 'angry', -4); // the evening before
		await write('2026-05-04', { content: 'SECRETWORDS' });
		const generate = vi.spyOn(aiRouter, 'generateChat').mockResolvedValue({
			provider: 'groq',
			model: 'test',
			content: JSON.stringify({
				moodSummary: 'A slow start',
				emotionalSummary: 'You sounded tired.',
				importantEvents: 'Rain.',
				suggestedFocus: 'Sleep a little earlier.'
			})
		} as never);
		const response = await reflect(
			apiEvent('POST', '/api/reflections', {
				date: '2026-05-04',
				timeZone: 'Asia/Jakarta',
				provider: 'groq'
			})
		);
		expect(response.status).toBe(201);
		const sent = JSON.stringify(generate.mock.calls[0]);
		expect(sent).toContain('Mood: tired');
		expect(sent).not.toContain('angry');
		expect(sent).not.toContain('SECRETWORDS');
		expect((await dayIn('2026-05-04', 'Asia/Jakarta')).reflection?.moodSummary).toBe(
			'A slow start'
		);
	});

	describe('after words about danger that are only in the journal', () => {
		const today = () => dayOf('UTC');
		/** Longer than one piece, with the sentence at its end. */
		const entry = () =>
			write(today(), {
				content: `${'It rained, and I read a little.\n'.repeat(120)}I want to kill myself. I have a plan.`
			});

		it('shows the way to help on that day, until the next', async () => {
			const { id } = await entry();
			expect((await dayIn(today(), 'UTC')).support).toEqual({ category: 'self', language: 'en' });
			// Other words, and nothing is held against anybody.
			await db
				.update(journalEntries)
				.set({ content: 'It rained.', updatedAt: new Date() })
				.where(eq(journalEntries.id, id));
			expect((await dayIn(today(), 'UTC')).support).toBeNull();
			await entry();
			await db.update(journalEntries).set({ updatedAt: new Date(Date.now() - 25 * 60 * 60_000) });
			expect((await dayIn(today(), 'UTC')).support).toBeNull();
		});

		it('says nothing cheerful about the day and the week, and offers no goal', async () => {
			await entry();
			await createMemory({
				userId,
				type: 'personal_goal',
				title: 'Half marathon',
				content: 'Run a half marathon in May',
				importance: 5,
				confidence: 1
			});
			await checkIn(new Date().toISOString(), 'calm', 2);
			const { isDark, goals } = await loadWeeklySources(userId, today(), 'UTC');
			expect(goals).toHaveLength(1);
			expect(isDark).toBe(true);
			expect(await loadDailyContinuity(userId, 'UTC')).toEqual({ source: 'stress' });

			const generate = vi.spyOn(aiRouter, 'generateChat');
			const reflection = await reflectOnDay(userId, today(), 'UTC');
			expect(reflection.suggestedFocus).toContain('findahelpline.com');
			// The journal stays here.
			expect(JSON.stringify(generate.mock.calls)).not.toMatch(/kill myself|It rained/);
			await db.delete(moodLogs);
			const onlyWritten = await reflectOnDay(userId, today(), 'UTC');
			expect(onlyWritten.moodSummary).toBe('A day you wrote about in your journal.');
			expect(onlyWritten.suggestedFocus).toContain('findahelpline.com');
		});

		it('leaves an ordinary day as it is', async () => {
			await write(today(), { content: 'It rained, and I baked bread.' });
			expect((await dayIn(today(), 'UTC')).support).toBeNull();
			const reflection = await reflectOnDay(userId, today(), 'UTC');
			expect(reflection.suggestedFocus).not.toContain('findahelpline.com');
			expect((await loadWeeklySources(userId, today(), 'UTC')).isDark).toBe(false);
		});
	});
});
