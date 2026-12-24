import { and, desc, eq, gte, inArray } from 'drizzle-orm';
import { isAutomaticConversationTitle } from '../conversations/title';
import { db } from '../db';
import { conversations, memories, messages, moodLogs } from '../db/schema';
import { buildDailyContinuity, type DailyContinuity } from './daily';

const RECENT_MOOD_DAYS = 7;

/** Today's opening prompt, or `null` once the user has already talked today. */
export async function loadDailyContinuity(userId: string): Promise<DailyContinuity | null> {
	const startOfToday = new Date();
	startOfToday.setHours(0, 0, 0, 0);
	const [messageToday] = await db
		.select({ id: messages.id })
		.from(messages)
		.innerJoin(conversations, eq(messages.conversationId, conversations.id))
		.where(and(eq(conversations.userId, userId), gte(messages.createdAt, startOfToday)))
		.limit(1);
	if (messageToday) return null;

	const recentMoodCutoff = new Date(startOfToday);
	recentMoodCutoff.setDate(recentMoodCutoff.getDate() - RECENT_MOOD_DAYS);
	const [[latestMood], [goal], [latestConversation]] = await Promise.all([
		db
			.select({
				moodLabel: moodLogs.moodLabel,
				moodScore: moodLogs.moodScore,
				energyLevel: moodLogs.energyLevel,
				stressLevel: moodLogs.stressLevel
			})
			.from(moodLogs)
			.where(and(eq(moodLogs.userId, userId), gte(moodLogs.createdAt, recentMoodCutoff)))
			.orderBy(desc(moodLogs.createdAt))
			.limit(1),
		db
			.select({ title: memories.title, content: memories.content })
			.from(memories)
			.where(
				and(
					eq(memories.userId, userId),
					eq(memories.isSensitive, false),
					inArray(memories.type, ['personal_goal', 'project_memory'])
				)
			)
			.orderBy(desc(memories.importance), desc(memories.updatedAt))
			.limit(1),
		db
			.select({ title: conversations.title })
			.from(conversations)
			.where(eq(conversations.userId, userId))
			.orderBy(desc(conversations.updatedAt))
			.limit(1)
	]);
	return buildDailyContinuity({
		latestMood,
		goal,
		conversationTitle: isAutomaticConversationTitle(latestConversation?.title)
			? null
			: latestConversation?.title
	});
}
