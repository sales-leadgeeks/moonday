import { randomUUID } from 'node:crypto';
import { db } from '../../lib/server/db/client';
import type { AccountRole } from '../../lib/types/account';
import {
	EMBEDDING_DIMENSION,
	accounts,
	conversations,
	dailyReflections,
	memories,
	memoryEmbeddings,
	messages,
	moodLogs,
	responseFeedback,
	sessions,
	userProfiles,
	users,
	weeklyReflections
} from '../../lib/server/db/schema';

const at = (minute: number) => new Date(Date.UTC(2026, 9, 1, 8, minute));

/** A user with something in every table and every column that is exported. The caller removes it. */
export async function insertFullUser(
	characterId: string | null = null,
	login?: { username: string; role: AccountRole }
): Promise<string> {
	const [{ id: userId }] = await db.insert(users).values({ displayName: 'Mira' }).returning();
	await db.insert(userProfiles).values({
		id: userId,
		name: 'Mira',
		bio: 'Grows tomatoes',
		occupation: 'Gardener',
		communicationStyle: { tone: 'Analytical', formality: 'Professional' },
		preferences: { proactiveCheckInTime: 'evening' }
	});
	const [long, short] = await db
		.insert(conversations)
		.values([
			{
				userId,
				title: 'Harvest',
				summary: 'Talked about the garden.',
				activeCharacterId: characterId,
				memoryExtractionEnabled: false,
				lastEmotionLabel: 'calm',
				lastMoodScore: 2,
				createdAt: at(0),
				updatedAt: at(30)
			},
			{ userId, createdAt: at(1), updatedAt: at(1) }
		])
		.returning();
	const idPrefix = randomUUID().slice(0, -12);
	// All in the same millisecond: only the order tells them apart.
	const rows = await db
		.insert(messages)
		.values(
			Array.from({ length: 12 }, (_, index) => ({
				id: idPrefix + String(index).padStart(12, '0'),
				conversationId: long.id,
				role: index % 2 ? 'assistant' : 'user',
				content: `Line ${index} 🌿\nwith a second line`,
				provider: index % 2 ? 'groq' : null,
				model: index % 2 ? 'test-model' : null,
				emotionLabel: index % 2 ? null : 'calm',
				moodScore: index % 2 ? null : 1,
				emotionConfidence: index % 2 ? null : 0.73,
				createdAt: at(2)
			}))
		)
		.returning();
	await db.insert(messages).values({ conversationId: short.id, role: 'user', content: 'Alone' });
	await db.insert(responseFeedback).values({
		userId,
		messageId: rows[1].id,
		feedbackType: 'helpful',
		provider: 'groq',
		model: 'test-model'
	});
	const [tomatoes] = await db
		.insert(memories)
		.values([
			{
				userId,
				type: 'preference',
				title: 'Tomatoes',
				content: 'Mira is proud of her tomatoes.',
				importance: 7,
				confidence: 0.85,
				sourceConversationId: long.id,
				sourceMessageId: rows[0].id,
				lastReferencedAt: at(20)
			},
			{
				userId,
				type: 'emotional_pattern',
				title: 'Rain',
				content: 'Rainy days make Mira tired.',
				importance: 4,
				confidence: 0.75,
				isSensitive: true
			}
		])
		.returning();
	await db
		.insert(memoryEmbeddings)
		.values({ memoryId: tomatoes.id, embedding: new Array(EMBEDDING_DIMENSION).fill(0.05) });
	await db.insert(moodLogs).values({
		userId,
		moodLabel: 'calm',
		moodScore: 2,
		energyLevel: 3,
		stressLevel: 1,
		note: 'Slept well'
	});
	await db.insert(dailyReflections).values({
		userId,
		date: '2026-10-01',
		moodSummary: 'Calm',
		emotionalSummary: 'A quiet day',
		importantEvents: 'First harvest',
		suggestedFocus: 'Rest'
	});
	await db.insert(weeklyReflections).values({
		userId,
		weekStart: '2026-09-28',
		summary: 'A good week',
		whatHelped: 'The garden',
		whatFeltHeavy: 'Little',
		suggestedFocus: 'More of it',
		status: 'corrected',
		correction: 'It was a great week'
	});
	if (login) {
		await db.insert(accounts).values({ userId, ...login, passwordHash: 'not-a-hash' });
		await db
			.insert(sessions)
			.values({ userId, tokenHash: randomUUID(), expiresAt: new Date(Date.now() + 86_400_000) });
	}
	return userId;
}
