import { db } from '../client';
import { moodLogs } from '../schema';
import { eq, desc, gte, lte, and } from 'drizzle-orm';

export interface CreateMoodLogInput {
	/** Chosen by the client so a check-in it already shows keeps its identity. */
	id?: string;
	userId: string;
	moodLabel: string;
	moodScore: number; // -5 to 5
	energyLevel?: number | null;
	stressLevel?: number | null;
	note?: string | null;
	createdAt?: Date;
}

/**
 * Stores a check-in. Repeating a request with the same ID returns the check-in that is already there,
 * and `null` when that ID belongs to someone else.
 */
/** The same one again, because an answer got lost, stays one, with what was said last. `null` if the ID is somebody else's. */
export async function createMoodLog(input: CreateMoodLogInput) {
	const { moodLabel, moodScore, energyLevel = null, stressLevel = null, note = null } = input;
	const [saved] = await db
		.insert(moodLogs)
		.values({ ...input, createdAt: input.createdAt ?? new Date() })
		.onConflictDoUpdate({
			target: moodLogs.id,
			set: { moodLabel, moodScore, energyLevel, stressLevel, note },
			setWhere: eq(moodLogs.userId, input.userId)
		})
		.returning();
	return saved ?? null;
}

export async function getMoodLogsByUserId(userId: string, limitVal = 50) {
	return db
		.select()
		.from(moodLogs)
		.where(eq(moodLogs.userId, userId))
		.orderBy(desc(moodLogs.createdAt))
		.limit(limitVal);
}

export async function getMoodLogsInDateRange(userId: string, startDate: Date, endDate: Date) {
	return db
		.select()
		.from(moodLogs)
		.where(
			and(
				eq(moodLogs.userId, userId),
				gte(moodLogs.createdAt, startDate),
				lte(moodLogs.createdAt, endDate)
			)
		)
		.orderBy(desc(moodLogs.createdAt));
}

export async function deleteMoodLog(userId: string, id: string) {
	const [result] = await db
		.delete(moodLogs)
		.where(and(eq(moodLogs.id, id), eq(moodLogs.userId, userId)))
		.returning();
	return result || null;
}
