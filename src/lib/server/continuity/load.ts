import { and, desc, eq, gte } from 'drizzle-orm';
import { addDays, dayIn, startOfDay } from '../../time/day';
import type { DailyContinuity } from '../../types/continuity';
import { isAutomaticConversationTitle } from '../conversations/title';
import { db } from '../db';
import { listOngoing } from '../db/queries/memories';
import { conversations, messages, moodLogs } from '../db/schema';
import { chooseDailyContinuity } from './daily';

const RECENT_MOOD_DAYS = 7;
/** Enough to take turns with; nobody has more goals in sight than this. */
const MAX_ONGOING = 14;

/** What to open the user's day with, or `null` once they have already talked today. */
export async function loadDailyContinuity(
	userId: string,
	timeZone: string
): Promise<DailyContinuity | null> {
	const today = dayIn(timeZone);
	const [messageToday] = await db
		.select({ id: messages.id })
		.from(messages)
		.innerJoin(conversations, eq(messages.conversationId, conversations.id))
		.where(
			and(
				eq(conversations.userId, userId),
				eq(messages.role, 'user'),
				gte(messages.createdAt, startOfDay(today, timeZone))
			)
		)
		.limit(1);
	if (messageToday) return null;

	const recently = startOfDay(addDays(today, -RECENT_MOOD_DAYS), timeZone);
	const [[latestMood], ongoing, [latestConversation]] = await Promise.all([
		db
			.select({ stressLevel: moodLogs.stressLevel })
			.from(moodLogs)
			.where(and(eq(moodLogs.userId, userId), gte(moodLogs.createdAt, recently)))
			.orderBy(desc(moodLogs.createdAt))
			.limit(1),
		listOngoing(userId, MAX_ONGOING),
		db
			.select({ title: conversations.title })
			.from(conversations)
			.where(eq(conversations.userId, userId))
			.orderBy(desc(conversations.updatedAt))
			.limit(1)
	]);
	const title = latestConversation?.title;
	return chooseDailyContinuity(
		{
			stressLevel: latestMood?.stressLevel,
			ongoing,
			conversationTitle: isAutomaticConversationTitle(title) ? null : title
		},
		today
	);
}
