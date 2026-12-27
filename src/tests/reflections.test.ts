import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';

const model = vi.hoisted(() => ({ answer: '{}', prompt: '' }));
/** A small one, so that a long day needs few words. */
const BUDGET = 500;
vi.mock('../lib/server/conversations/window', async (original) => ({
	...(await original<typeof import('../lib/server/conversations/window')>()),
	historyBudget: () => BUDGET
}));
vi.mock('$lib/server/ai/router', () => ({
	aiRouter: {
		route: () => ({ provider: 'groq', model: 'test' }),
		generateChat: async (_task: string, { messages }: { messages: Array<{ content: string }> }) => {
			model.prompt = messages.at(-1)!.content;
			return { content: model.answer, provider: 'groq', model: 'test' };
		}
	}
}));

import { estimateTokens } from '../lib/server/conversations/window';
import { closeDatabase, db } from '../lib/server/db/client';
import { reviewWeeklyReflection, saveWeeklyReflection } from '../lib/server/db/queries/reflections';
import { conversations, messages, moodLogs, users } from '../lib/server/db/schema';
import { reflectOnDay } from '../lib/server/journal/daily';

describe.skipIf(!databaseAvailable)('looking back', () => {
	const DAY = '2026-10-01';
	let userId: string;
	let conversationId: string;

	beforeAll(async () => {
		[{ id: userId }] = await db.insert(users).values({ displayName: 'Looks back' }).returning();
	});
	beforeEach(async () => {
		await db.delete(conversations).where(eq(conversations.userId, userId));
		await db.delete(moodLogs).where(eq(moodLogs.userId, userId));
		[{ id: conversationId }] = await db
			.insert(conversations)
			.values({ userId, createdAt: new Date(`${DAY}T00:00:00Z`) })
			.returning();
	});
	afterAll(async () => {
		await db.delete(users).where(eq(users.id, userId));
		await closeDatabase();
	});
	const say = (count: number, content: (index: number) => string) =>
		db.insert(messages).values(
			Array.from({ length: count }, (_, index) => ({
				conversationId,
				role: 'user',
				content: content(index),
				createdAt: new Date(Date.UTC(2026, 9, 1, 8, 0, index))
			}))
		);

	it('keeps the good parts of an answer that is not quite as asked', async () => {
		await say(1, () => 'The garden was quiet.');
		model.answer =
			'Here you are:\n```json\n{"moodSummary": "A quiet day.", "emotionalSummary": null, "importantEvents": ["garden"]}\n```\nTake care!';
		const reflection = await reflectOnDay(userId, DAY, 'UTC');
		expect(reflection.moodSummary).toBe('A quiet day.');
		expect(reflection.emotionalSummary).toBeTruthy();
		expect(reflection.importantEvents).toBeTruthy();
	});

	it('asks nobody about a day with nothing but a greeting', async () => {
		await db.insert(messages).values({
			conversationId,
			role: 'assistant',
			content: 'Hello! How was your day?',
			createdAt: new Date(`${DAY}T08:00:00Z`)
		});
		model.prompt = '';
		model.answer = '{"moodSummary": "Somebody said hello."}';
		const reflection = await reflectOnDay(userId, DAY, 'UTC');
		expect(model.prompt).toBe('');
		expect(reflection.moodSummary).not.toContain('hello');
	});

	it('lists nothing that a dark day held as an event', async () => {
		await say(1, () => 'I took all the pills I had, I want to die.');
		model.answer =
			'{"moodSummary": "A hard day.", "importantEvents": ["took all the pills"], "suggestedFocus": "Rest."}';
		const reflection = await reflectOnDay(userId, DAY, 'UTC');
		expect(reflection.importantEvents).toBe('Conversations and check-ins.');
		expect(JSON.stringify(reflection)).not.toContain('pills');
	});

	it('sends no more of a long day than a model can read, and says so', async () => {
		await say(30, (index) => `Message ${index}. ${'And so on, and so on. '.repeat(5)}`);
		model.answer = '{"moodSummary": "A long day."}';
		await reflectOnDay(userId, DAY, 'UTC');
		expect(estimateTokens(model.prompt)).toBeLessThan(BUDGET * 1.2);
		expect(model.prompt).toContain('Message 29.');
		expect(model.prompt).not.toContain('Message 0.');
		expect(model.prompt).toMatch(/\(\d+ earlier ones left out\)/);
	});

	it('tells the model nothing about energy or stress that nobody gave', async () => {
		await db.insert(moodLogs).values({
			userId,
			moodLabel: 'happy',
			moodScore: 4,
			energyLevel: 5,
			createdAt: new Date(`${DAY}T09:00:00Z`)
		});
		model.answer = '{}';
		await reflectOnDay(userId, DAY, 'UTC');
		expect(model.prompt).toContain('energy 5 of 5');
		expect(model.prompt).not.toMatch(/stress|null/i);
	});

	it('never replaces what the user said about a week', async () => {
		const draft = { summary: 's', whatHelped: 'h', whatFeltHeavy: 'f', suggestedFocus: 'n' };
		const { id } = await saveWeeklyReflection(userId, '2026-09-28', draft);
		await reviewWeeklyReflection(userId, id, 'It was the move, not work.');
		const again = await saveWeeklyReflection(userId, '2026-09-28', { ...draft, summary: 'new' });
		expect(again).toMatchObject({
			summary: 'new',
			status: 'corrected',
			correction: 'It was the move, not work.'
		});
		// One that was only put away comes back when it is asked for, with those words.
		await reviewWeeklyReflection(userId, id, null);
		expect(await saveWeeklyReflection(userId, '2026-09-28', draft)).toMatchObject({
			status: 'corrected',
			correction: 'It was the move, not work.'
		});
		const other = await saveWeeklyReflection(userId, '2026-10-05', draft);
		await reviewWeeklyReflection(userId, other.id, null);
		expect(await saveWeeklyReflection(userId, '2026-10-05', draft)).toMatchObject({
			status: 'active',
			correction: null
		});
	});
});
