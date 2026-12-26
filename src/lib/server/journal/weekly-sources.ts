import { and, desc, eq, gte, isNull } from 'drizzle-orm';
import { startOfDay } from '../../time/day';
import { anyIsAboutDanger } from '../chat/safety';
import { db } from '../db';
import { dailyReflections, memories, moodLogs } from '../db/schema';
import { getUserMessagesInRange } from '../db/queries/messages';
import { whatMayComeUp } from '../memory/sensitive';
import type { WeeklySource } from './weekly';
import { wroteAboutDanger } from './written';

const MESSAGES_LOOKED_AT = 100;

/** What the week's draft is built from: check-ins, daily reflections and the user's goals. */
export async function loadWeeklySources(
	userId: string,
	weekStart: string,
	timeZone: string
): Promise<WeeklySource> {
	const [checkIns, reflections, goals] = await Promise.all([
		db
			.select({
				moodScore: moodLogs.moodScore,
				stressLevel: moodLogs.stressLevel,
				note: moodLogs.note,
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
			.select({
				title: memories.title,
				content: memories.content,
				isSensitive: memories.isSensitive
			})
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
	]);
	/** The latest of the week. The rules read each of them. */
	const said = (await getUserMessagesInRange(userId, startOfDay(weekStart, timeZone), new Date()))
		.filter(({ role }) => role === 'user')
		.slice(-MESSAGES_LOOKED_AT);
	const isDark =
		// A reflection on a day that was about danger points to helplines, in either language (`daily.ts`).
		reflections.some(({ suggestedFocus }) => suggestedFocus?.includes('findahelpline.com')) ||
		(await wroteAboutDanger(userId, { from: weekStart })) ||
		(await anyIsAboutDanger([
			...checkIns.map(({ note }) => ({ role: 'user', content: note ?? '' })),
			...said
		]));
	const moods = checkIns.map(({ moodScore, stressLevel, createdAt }) => ({
		moodScore,
		stressLevel,
		createdAt
	}));
	return { moods, reflections, goals: whatMayComeUp(goals, 3), isDark };
}
