import { db } from '../client';
import { dailyReflections, weeklyReflections } from '../schema';
import { eq, desc, and, sql } from 'drizzle-orm';

export interface CreateReflectionInput {
	userId: string;
	date: string; // 'YYYY-MM-DD'
	moodSummary?: string;
	emotionalSummary?: string;
	importantEvents?: string;
	suggestedFocus?: string;
}

export async function createDailyReflection(input: CreateReflectionInput) {
	const [result] = await db
		.insert(dailyReflections)
		.values({
			userId: input.userId,
			date: input.date,
			moodSummary: input.moodSummary,
			emotionalSummary: input.emotionalSummary,
			importantEvents: input.importantEvents,
			suggestedFocus: input.suggestedFocus
		})
		.returning();
	return result;
}

export async function getDailyReflectionByDate(userId: string, date: string) {
	const [result] = await db
		.select()
		.from(dailyReflections)
		.where(and(eq(dailyReflections.userId, userId), eq(dailyReflections.date, date)))
		.limit(1);
	return result || null;
}

export async function getDailyReflectionsByUserId(userId: string, limitVal = 30) {
	return db
		.select()
		.from(dailyReflections)
		.where(eq(dailyReflections.userId, userId))
		.orderBy(desc(dailyReflections.date))
		.limit(limitVal);
}

/** Writes the reflection for a day, replacing the one that is there. */
export async function saveDailyReflection(input: CreateReflectionInput) {
	const { moodSummary, emotionalSummary, importantEvents, suggestedFocus } = input;
	const content = { moodSummary, emotionalSummary, importantEvents, suggestedFocus };
	const [result] = await db
		.insert(dailyReflections)
		.values(input)
		.onConflictDoUpdate({
			target: [dailyReflections.userId, dailyReflections.date],
			set: { ...content, updatedAt: new Date() }
		})
		.returning();
	return result;
}

export async function deleteDailyReflection(userId: string, id: string) {
	const [result] = await db
		.delete(dailyReflections)
		.where(and(eq(dailyReflections.id, id), eq(dailyReflections.userId, userId)))
		.returning();
	return result || null;
}

export type WeeklyDraft = Pick<
	typeof weeklyReflections.$inferInsert,
	'summary' | 'whatHelped' | 'whatFeltHeavy' | 'suggestedFocus'
>;

export async function getWeeklyReflection(userId: string, weekStart: string) {
	const [result] = await db
		.select()
		.from(weeklyReflections)
		.where(and(eq(weeklyReflections.userId, userId), eq(weeklyReflections.weekStart, weekStart)))
		.limit(1);
	return result ?? null;
}

/** Saves the week's reflection. A new draft replaces an earlier one, but never what the user said about it. */
export async function saveWeeklyReflection(userId: string, weekStart: string, draft: WeeklyDraft) {
	const [result] = await db
		.insert(weeklyReflections)
		.values({ userId, weekStart, ...draft })
		.onConflictDoUpdate({
			target: [weeklyReflections.userId, weeklyReflections.weekStart],
			set: {
				...draft,
				status: sql`case when ${weeklyReflections.correction} is null then 'active' else 'corrected' end`,
				updatedAt: new Date()
			}
		})
		.returning();
	return result;
}

/** Records the user's verdict on a weekly reflection: a correction, or a dismissal, which keeps an earlier correction. */
export async function reviewWeeklyReflection(
	userId: string,
	id: string,
	correction: string | null
) {
	const [result] = await db
		.update(weeklyReflections)
		.set({
			...(correction === null
				? { status: 'dismissed' as const }
				: { status: 'corrected' as const, correction }),
			updatedAt: new Date()
		})
		.where(and(eq(weeklyReflections.id, id), eq(weeklyReflections.userId, userId)))
		.returning();
	return result ?? null;
}
