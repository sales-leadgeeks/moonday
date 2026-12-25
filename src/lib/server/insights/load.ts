import { and, desc, eq, gte, isNotNull } from 'drizzle-orm';
import { addDays, dayIn, startOfDay } from '../../time/day';
import type { PatternReport } from '../../types/insights';
import { db } from '../db';
import { isNoCopy } from '../db/queries/messages';
import { listDismissedPatterns } from '../db/queries/patterns';
import { conversations, messages, moodLogs } from '../db/schema';
import { findPatterns, type MoodPoint } from './patterns';

/** Long enough for a dozen Sundays, short enough to be about now. */
const DAYS_LOOKED_AT = 90;
const MAX_MESSAGES = 2_000;
/** Below this the tone of a message was a guess. */
const MIN_TONE_CONFIDENCE = 0.6;

/** What may be a pattern in the user's last three months. Worked out on request and stored nowhere. */
export async function loadPatterns(userId: string, timeZone: string): Promise<PatternReport> {
	const since = startOfDay(addDays(dayIn(timeZone), -DAYS_LOOKED_AT), timeZone);
	const [checkIns, tones, dismissed] = await Promise.all([
		db
			.select({ at: moodLogs.createdAt, score: moodLogs.moodScore, text: moodLogs.note })
			.from(moodLogs)
			.where(and(eq(moodLogs.userId, userId), gte(moodLogs.createdAt, since))),
		db
			.select({ at: messages.createdAt, score: messages.moodScore, text: messages.content })
			.from(messages)
			.innerJoin(conversations, eq(messages.conversationId, conversations.id))
			.where(
				and(
					eq(conversations.userId, userId),
					eq(messages.role, 'user'),
					isNoCopy(),
					isNotNull(messages.moodScore),
					gte(messages.emotionConfidence, MIN_TONE_CONFIDENCE),
					gte(messages.createdAt, since)
				)
			)
			.orderBy(desc(messages.createdAt))
			.limit(MAX_MESSAGES),
		listDismissedPatterns(userId)
	]);
	const hourIn = new Intl.DateTimeFormat('en-GB', { timeZone, hour: 'numeric', hourCycle: 'h23' });
	const points = [...checkIns, ...tones].map(({ at, score, text }): MoodPoint => ({
		day: dayIn(timeZone, at),
		hour: Number(hourIn.format(at)),
		score: score ?? 0,
		text: text ?? ''
	}));
	return findPatterns(points, new Set(dismissed.map(({ pattern }) => pattern)));
}
