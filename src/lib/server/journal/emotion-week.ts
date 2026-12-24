import { getMoodLogsInDateRange } from '$lib/server/db/queries/mood';
import { getUserMessageEmotionsInRange } from '$lib/server/db/queries/messages';
import {
	previousWeekStart,
	summarizeEmotionWeek,
	type EmotionWeekSummary
} from '$lib/server/emotion/summarize';
import { addDays, startOfDay } from '$lib/time/day';

/**
 * Loads two weeks of mood check-ins and user-message emotions (bounded to the
 * previous week's Monday through the end of `weekStart`'s week) and returns
 * the deterministic summary. Nothing is persisted.
 */
export async function loadEmotionWeekSummary(
	userId: string,
	weekStart: string,
	timeZone: string
): Promise<EmotionWeekSummary> {
	const rangeStart = startOfDay(previousWeekStart(weekStart), timeZone);
	const currentStart = startOfDay(weekStart, timeZone);
	const rangeEnd = startOfDay(addDays(weekStart, 7), timeZone);

	const [moodRows, messageEmotions] = await Promise.all([
		// getMoodLogsInDateRange is inclusive of its end; stop 1 ms before next Monday.
		getMoodLogsInDateRange(userId, rangeStart, new Date(rangeEnd.getTime() - 1)),
		getUserMessageEmotionsInRange(userId, rangeStart, rangeEnd)
	]);
	const moodLogs = moodRows.map((row) => ({
		createdAt: row.createdAt,
		moodScore: row.moodScore,
		moodLabel: row.moodLabel
	}));
	const isCurrent = (row: { createdAt: Date }) => row.createdAt >= currentStart;

	return summarizeEmotionWeek({
		weekStart,
		timeZone,
		moodLogs: moodLogs.filter(isCurrent),
		messageEmotions: messageEmotions.filter(isCurrent),
		previous: {
			moodLogs: moodLogs.filter((row) => !isCurrent(row)),
			messageEmotions: messageEmotions.filter((row) => !isCurrent(row))
		}
	});
}
