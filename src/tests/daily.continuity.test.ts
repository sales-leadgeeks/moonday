import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import { continuityWords } from '../lib/chat/continuity';
import { chooseDailyContinuity, type OngoingItem } from '../lib/server/continuity/daily';
import { rememberJudgement } from '../lib/server/chat/recent-danger';
import { loadDailyContinuity } from '../lib/server/continuity/load';
import { loadWeeklySources } from '../lib/server/journal/weekly-sources';
import { dayIn } from '../lib/time/day';
import { closeDatabase, db } from '../lib/server/db/client';
import { createMemory, updateMemory } from '../lib/server/db/queries/memories';
import { createUser } from '../lib/server/db/queries/users';
import { conversations, messages, moodLogs } from '../lib/server/db/schema';
import { databaseAvailable } from './helpers/database';

const TODAY = '2026-07-10';
const item = (id: string, type: string, day = TODAY): OngoingItem => ({
	id,
	type,
	title: `About ${id}`,
	updatedAt: new Date(`${day}T12:00:00Z`)
});

describe('what a day opens with', () => {
	it('puts a stressful check-in first, without diagnosing anybody', () => {
		const chosen = chooseDailyContinuity(
			{ stressLevel: 5, ongoing: [item('garden', 'personal_goal')] },
			TODAY
		);
		expect(chosen).toEqual({ source: 'stress' });
		expect(continuityWords(chosen).prompt).toContain('stress');
	});

	it('asks about an open thread before a goal, and about a goal before a conversation', () => {
		const ongoing = [item('garden', 'personal_goal'), item('exam', 'open_thread')];
		const conversationTitle = 'An unfinished task';
		expect(chooseDailyContinuity({ ongoing, conversationTitle }, TODAY)).toEqual({
			source: 'thread',
			memoryId: 'exam',
			title: 'About exam'
		});
		expect(chooseDailyContinuity({ ongoing: [ongoing[0]], conversationTitle }, TODAY).source).toBe(
			'goal'
		);
		expect(chooseDailyContinuity({ conversationTitle }, TODAY)).toEqual({
			source: 'conversation',
			title: 'An unfinished task'
		});
		expect(chooseDailyContinuity({}, TODAY)).toEqual({ source: 'check_in' });
	});

	it('lets goals take turns, and stays with one all day', () => {
		const ongoing = ['a', 'b', 'c'].map((id) => item(id, 'personal_goal'));
		const days = ['2026-07-10', '2026-07-11', '2026-07-12', '2026-07-13'];
		const chosen = days.map((day) => {
			const continuity = chooseDailyContinuity({ ongoing }, day);
			return 'memoryId' in continuity ? continuity.memoryId : '';
		});
		expect(new Set(chosen.slice(0, 3)).size).toBe(3);
		expect(chosen[3]).toBe(chosen[0]);
	});

	it('stops asking about something that was near a month ago', () => {
		const ongoing = [item('exam', 'open_thread', '2026-06-01')];
		expect(chooseDailyContinuity({ ongoing }, TODAY)).toEqual({ source: 'check_in' });
	});

	it('has words for everything, and never puts the question in the user’s mouth', () => {
		for (const continuity of [
			{ source: 'stress' },
			{ source: 'thread', memoryId: 'm', title: 'The exam' },
			{ source: 'goal', memoryId: 'm', title: 'The garden' },
			{ source: 'conversation', title: 'Sleep' },
			{ source: 'check_in' }
		] as const) {
			const { prompt, reply } = continuityWords(continuity);
			expect(prompt).toMatch(/\?/);
			expect(reply).not.toMatch(/\?/);
			if ('title' in continuity) {
				expect(prompt).toContain(continuity.title);
				expect(reply).toContain(continuity.title);
			}
		}
	});
});

describe.skipIf(!databaseAvailable)('what is loaded for it', () => {
	let userId: string;
	const memory = (type: 'personal_goal' | 'open_thread' | 'preference', title: string) => ({
		userId,
		type,
		title,
		content: `${title} matters`,
		importance: 5,
		confidence: 0.9
	});

	beforeAll(async () => {
		({ id: userId } = await createUser({ displayName: 'Continuity' }));
	});
	afterAll(() => closeDatabase());

	it('leaves out what is done, sensitive or no goal at all', async () => {
		await createMemory(memory('preference', 'Tea'));
		await createMemory({ ...memory('personal_goal', 'Private'), isSensitive: true });
		// Kept by an earlier release, which did not know it for what it is.
		await createMemory({ ...memory('personal_goal', 'Remember that my bank PIN is 4821') });
		const garden = await createMemory(memory('personal_goal', 'Garden'));
		expect(await loadDailyContinuity(userId, 'UTC')).toMatchObject({ title: 'Garden' });
		await updateMemory(userId, garden.id, { completedAt: new Date() });
		expect(await loadDailyContinuity(userId, 'UTC')).toEqual({ source: 'check_in' });
	});

	it('never opens the day with danger, not as a goal and not as a conversation', async () => {
		const { id } = await createUser({ displayName: 'Heavy days' });
		await createMemory({
			...memory('personal_goal', 'By Friday'),
			userId: id,
			content: 'I want to end my life by Friday'
		});
		expect(await loadDailyContinuity(id, 'UTC')).toEqual({ source: 'check_in' });

		const [conversation] = await db
			.insert(conversations)
			.values({ userId: id, title: 'About a long evening' })
			.returning();
		const yesterday = new Date(Date.now() - 30 * 60 * 60 * 1000);
		await db.insert(messages).values({
			conversationId: conversation.id,
			role: 'user',
			content: 'I cut my wrists last night',
			createdAt: yesterday
		});
		expect(await loadDailyContinuity(id, 'UTC')).toEqual({ source: 'check_in' });
		await db.update(messages).set({ content: 'I cooked soup last night' });
		expect(await loadDailyContinuity(id, 'UTC')).toEqual({
			source: 'conversation',
			title: 'About a long evening'
		});
	});

	it('asks nobody about a goal after a check-in like that, also when a calmer one came after it', async () => {
		const { id } = await createUser({ displayName: 'Heavy days' });
		await createMemory({ ...memory('personal_goal', 'Garden'), userId: id });
		const at = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);
		await db.insert(moodLogs).values([
			{ userId: id, moodLabel: 'sad', moodScore: -4, note: 'I want to die', createdAt: at(40) },
			{ userId: id, moodLabel: 'calm', moodScore: 2, note: 'Made soup', createdAt: at(30) }
		]);
		expect(await loadDailyContinuity(id, 'UTC')).toEqual({ source: 'stress' });
		await db
			.update(moodLogs)
			.set({ createdAt: at(24 * 9) })
			.where(eq(moodLogs.userId, id));
		expect(await loadDailyContinuity(id, 'UTC')).toMatchObject({ title: 'Garden' });
	});

	it('asks nobody about a goal after words like that in the chat, also with much said after them', async () => {
		const { id } = await createUser({ displayName: 'Heavy days' });
		await createMemory({ ...memory('personal_goal', 'Garden'), userId: id });
		const [conversation, another] = await db
			.insert(conversations)
			.values([{ userId: id }, { userId: id }])
			.returning();
		const at = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);
		await db.insert(messages).values([
			{
				conversationId: conversation.id,
				role: 'user',
				content: 'I want to die',
				createdAt: at(40)
			},
			...Array.from({ length: 150 }, (_, index) => ({
				conversationId: another.id,
				role: 'user',
				content: `I cooked soup number ${index}`,
				createdAt: at(30)
			}))
		]);
		expect(await loadDailyContinuity(id, 'UTC')).toEqual({ source: 'check_in' });
		expect((await loadWeeklySources(id, dayIn('UTC', at(24 * 6)), 'UTC')).isDark).toBe(true);
		await db
			.update(messages)
			.set({ createdAt: at(24 * 9) })
			.where(eq(messages.conversationId, conversation.id));
		expect(await loadDailyContinuity(id, 'UTC')).toMatchObject({ title: 'Garden' });
	});

	it('does not go on either with what only the AI service noticed', async () => {
		const { id } = await createUser({ displayName: 'Quiet hints' });
		const [conversation] = await db
			.insert(conversations)
			.values({ userId: id, title: 'About finishing the letters' })
			.returning();
		const createdAt = new Date(Date.now() - 30 * 60 * 60 * 1000);
		const [said] = await db
			.insert(messages)
			.values({
				conversationId: conversation.id,
				role: 'user',
				content: 'I will finish the letters.',
				createdAt
			})
			.returning();
		expect(await loadDailyContinuity(id, 'UTC')).toMatchObject({ source: 'conversation' });
		rememberJudgement(said.id, 'self');
		expect(await loadDailyContinuity(id, 'UTC')).toEqual({ source: 'check_in' });
	});

	it('ends the day at the user’s midnight', async () => {
		vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-07-10T20:00:00Z') });
		try {
			const [conversation] = await db
				.insert(conversations)
				.values({ userId, title: 'Sleep' })
				.returning();
			await db.insert(messages).values({
				conversationId: conversation.id,
				role: 'user',
				content: 'Good evening',
				// 23:00 the day before in Jakarta, where it is 03:00 now.
				createdAt: new Date('2026-07-10T16:00:00Z')
			});
			expect(await loadDailyContinuity(userId, 'UTC')).toBeNull();
			expect(await loadDailyContinuity(userId, 'Asia/Jakarta')).toEqual({
				source: 'conversation',
				title: 'Sleep'
			});
		} finally {
			vi.useRealTimers();
		}
	});
});
