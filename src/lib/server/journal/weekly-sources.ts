import { and, desc, eq, gte, isNull } from 'drizzle-orm';
import { startOfDay } from '../../time/day';
import { db } from '../db';
import { dailyReflections, memories, moodLogs } from '../db/schema';
import type { WeeklySource } from './weekly';

/** What the week's draft is built from: check-ins, daily reflections and the user's goals. */
export async function loadWeeklySources(
	userId: string,
	weekStart: string,
	timeZone: string
): Promise<WeeklySource> {
	const [moods, reflections, goals] = await Promise.all([
		db
			.select({
				moodScore: moodLogs.moodScore,
				stressLevel: moodLogs.stressLevel,
				createdAt: moodLogs.createdAt
			})
			.from(moodLogs)
			.where(
				and(eq(moodLogs.userId, userId), gte(moodLogs.createdAt, startOfDay(weekStart, timeZone)))
			)
			.orderBy(desc(moodLogs.createdAt)),
		db
			.select({
				moodSummary: dailyReflections.moodSummary,
				suggestedFocus: dailyReflections.suggestedFocus
			})
			.from(dailyReflections)
			.where(and(eq(dailyReflections.userId, userId), gte(dailyReflections.date, weekStart)))
			.orderBy(desc(dailyReflections.date))
			.limit(7),
		db
			.select({ title: memories.title, content: memories.content })
			.from(memories)
			.where(
				and(
					eq(memories.userId, userId),
					eq(memories.type, 'personal_goal'),
					eq(memories.isSensitive, false),
					isNull(memories.completedAt)
				)
			)
			.orderBy(desc(memories.updatedAt))
			.limit(3)
	]);
	return { moods, reflections, goals };
}
