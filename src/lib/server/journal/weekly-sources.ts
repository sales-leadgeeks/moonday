import { and, desc, eq, gte, isNull } from 'drizzle-orm';
import type { CrisisCategory } from '../../safety/categories';
import { startOfDay } from '../../time/day';
import { anyIsAboutDanger } from '../chat/safety';
import { db } from '../db';
import { dailyReflections, memories, moodLogs } from '../db/schema';
import { whatMayComeUp } from '../memory/sensitive';
import type { WeeklySource } from './weekly';
import { saidSomethingDark, wroteAboutDanger } from './written';

/** A dizzy spell or a worry about a friend makes no dark week, and until Monday there is no way to put this away. */
const OF_ONES_OWN: readonly CrisisCategory[] = ['self', 'threatened'];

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
	const isDark =
		// A reflection on a day that was about danger points to helplines, in either language (`daily.ts`).
		reflections.some(({ suggestedFocus }) => suggestedFocus?.includes('findahelpline.com')) ||
		(await wroteAboutDanger(userId, { from: weekStart }, OF_ONES_OWN)) ||
		(await anyIsAboutDanger(
			checkIns.map(({ note }) => ({ role: 'user', content: note ?? '' })),
			OF_ONES_OWN
		)) ||
		(await saidSomethingDark(userId, startOfDay(weekStart, timeZone), OF_ONES_OWN));
	const moods = checkIns.map(({ moodScore, stressLevel, createdAt }) => ({
		moodScore,
		stressLevel,
		createdAt
	}));
	return { moods, reflections, goals: whatMayComeUp(goals, 3), isDark };
}
