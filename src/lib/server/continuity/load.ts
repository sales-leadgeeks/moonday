import { and, desc, eq, gte } from 'drizzle-orm';
import { detectCrisisSignals } from '../../safety/crisis';
import { addDays, dayIn, startOfDay } from '../../time/day';
import type { DailyContinuity } from '../../types/continuity';
import { isAutomaticConversationTitle } from '../conversations/title';
import { db } from '../db';
import { listOngoing } from '../db/queries/memories';
import { getMessagesSince } from '../db/queries/messages';
import { conversations, messages, moodLogs } from '../db/schema';
import { chooseDailyContinuity } from './daily';

const RECENT_MOOD_DAYS = 7;
/** Enough to take turns with; nobody has more goals in sight than this. */
const MAX_ONGOING = 14;
/** How far back a conversation is looked at before MOONDAY suggests going on with it. */
const LATEST_MESSAGES = 40;

/** Whether the last things said in a conversation, or its title, may have been about somebody in danger. */
async function wasAboutDanger(conversationId: string, title: string | null): Promise<boolean> {
	const latest = await getMessagesSince(conversationId, null, LATEST_MESSAGES);
	return [
		title ?? '',
		...latest.filter(({ role }) => role === 'user').map(({ content }) => content)
	].some((text) => detectCrisisSignals(text));
}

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
			.select({ id: conversations.id, title: conversations.title })
			.from(conversations)
			.where(eq(conversations.userId, userId))
			.orderBy(desc(conversations.updatedAt))
			.limit(1)
	]);
	const title = latestConversation?.title;
	const isAnOpening =
		latestConversation &&
		!isAutomaticConversationTitle(title) &&
		!(await wasAboutDanger(latestConversation.id, title));
	return chooseDailyContinuity(
		{
			stressLevel: latestMood?.stressLevel,
			// "One small next step" towards something like that would be the worst thing to say.
			ongoing: ongoing.filter(({ title, content }) => !detectCrisisSignals(`${title}\n${content}`)),
			conversationTitle: isAnOpening ? title : null
		},
		today
	);
}
