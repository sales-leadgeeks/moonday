import { randomUUID } from 'node:crypto';
import { db } from '../../lib/server/db/client';
import type { AccountRole } from '../../lib/types/account';
import {
	characterProfiles,
	EMBEDDING_DIMENSION,
	accounts,
	conversations,
	dailyReflections,
	dismissedPatterns,
	journalEntries,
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

type FullUserOptions = {
	characterId?: string;
	login?: { username: string; role: AccountRole };
	/** Added to every text, to find out where this user's words turn up. */
	mark?: string;
};

/** A user with something in every table and every column that is exported. The caller removes it. */
export async function insertFullUser({
	characterId,
	login,
	mark
}: FullUserOptions = {}): Promise<string> {
	const say = (text: string) => (mark ? `${text} ${mark}` : text);
	const [{ id: userId }] = await db
		.insert(users)
		.values({ displayName: say('Mira') })
		.returning();
	await db.insert(userProfiles).values({
		id: userId,
		name: say('Mira'),
		bio: say('Grows tomatoes'),
		occupation: say('Gardener'),
		communicationStyle: { tone: 'Analytical', formality: 'Professional' },
		preferences: { proactiveCheckInTime: 'evening' }
	});
	const [long, short] = await db
		.insert(conversations)
		.values([
			{
				userId,
				title: say('Harvest'),
				summary: say('Talked about the garden.'),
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
				content: say(`Line ${index} 🌿\nwith a second line`),
				provider: index % 2 ? 'groq' : null,
				model: index % 2 ? 'test-model' : null,
				emotionLabel: index % 2 ? null : 'calm',
				moodScore: index % 2 ? null : 1,
				emotionConfidence: index % 2 ? null : 0.73,
				replyToId: index % 2 ? idPrefix + String(index - 1).padStart(12, '0') : null,
				createdAt: at(2)
			}))
		)
		.returning();
	await db
		.insert(messages)
		.values({ conversationId: short.id, role: 'user', content: say('Alone') });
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
				title: say('Tomatoes'),
				content: say('Mira is proud of her tomatoes.'),
				importance: 7,
				confidence: 0.85,
				sourceConversationId: long.id,
				sourceMessageId: rows[0].id,
				lastReferencedAt: at(20),
				notRelevantCount: 2,
				completedAt: at(30)
			},
			{
				userId,
				type: 'emotional_pattern',
				title: say('Rain'),
				content: say('Rainy days make Mira tired.'),
				importance: 4,
				confidence: 0.75,
				isSensitive: true
			}
		])
		.returning();
	await db
		.insert(memoryEmbeddings)
		.values({ memoryId: tomatoes.id, embedding: new Array(EMBEDDING_DIMENSION).fill(0.05) });
	const [mood] = await db
		.insert(moodLogs)
		.values({
			userId,
			moodLabel: 'calm',
			moodScore: 2,
			energyLevel: 3,
			stressLevel: 1,
			note: say('Slept well'),
			createdAt: at(10)
		})
		.returning();
	await db.insert(dailyReflections).values({
		userId,
		date: '2026-10-01',
		moodSummary: say('Calm'),
		emotionalSummary: say('A quiet day'),
		importantEvents: say('First harvest'),
		suggestedFocus: say('Rest')
	});
	await db.insert(characterProfiles).values({
		userId,
		name: say('Old Sailor'),
		description: say('Speaks like the sea'),
		tone: 'calm',
		traits: { warmth: 7, humor: 6, sarcasm: 3, honesty: 8, formality: 2, moralDirectness: 4 },
		systemPrompt: say('Short sentences, long pauses.')
	});
	await db.insert(journalEntries).values({
		userId,
		kind: 'evening',
		day: '2026-10-02',
		title: say('Let the day go'),
		content: say('Too many letters today.'),
		// Not finished: as something finished it would come back changed.
		isDraft: true,
		moodLogId: mood.id,
		conversationId: long.id
	});
	await db.insert(dismissedPatterns).values({ userId, pattern: say('topic:rain:heavier') });
	await db.insert(weeklyReflections).values({
		userId,
		weekStart: '2026-09-28',
		summary: say('A good week'),
		whatHelped: say('The garden'),
		whatFeltHeavy: say('Little'),
		suggestedFocus: say('More of it'),
		status: 'corrected',
		correction: say('It was a great week')
	});
	if (login) {
		await db.insert(accounts).values({ userId, ...login, passwordHash: 'not-a-hash' });
		await db
			.insert(sessions)
			.values({ userId, tokenHash: randomUUID(), expiresAt: new Date(Date.now() + 86_400_000) });
	}
	return userId;
}
