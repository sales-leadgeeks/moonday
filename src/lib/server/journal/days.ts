import { and, asc, eq, gte, lt } from 'drizzle-orm';
import { supportFor } from '../../safety/support';
import { addDays, dayIn, startOfDay } from '../../time/day';
import { db } from '../db';
import { listEntries } from '../db/queries/journal';
import { isAnyKeptLocal } from '../db/queries/kept-local';
import { isNoCopy } from '../db/queries/messages';
import { getMoodLogsInDateRange } from '../db/queries/mood';
import { getDailyReflectionByDate } from '../db/queries/reflections';
import { conversations, dailyReflections, journalEntries, messages } from '../db/schema';
import { supportForEntries } from './written';

/** What the user has from single days, where a day ends at their own midnight. */

const between = (from: string, to: string, timeZone: string) => ({
	start: startOfDay(from, timeZone),
	/** The first moment that no longer belongs to it. */
	end: startOfDay(addDays(to, 1), timeZone)
});

const moodsBetween = (userId: string, { start, end }: { start: Date; end: Date }) =>
	getMoodLogsInDateRange(userId, start, new Date(end.getTime() - 1));

/** When and where the user wrote something, oldest first. Without the words. */
const writtenBetween = (userId: string, { start, end }: { start: Date; end: Date }) =>
	db
		.select({
			messageId: messages.id,
			at: messages.createdAt,
			id: conversations.id,
			title: conversations.title
		})
		.from(messages)
		.innerJoin(conversations, eq(messages.conversationId, conversations.id))
		.where(
			and(
				eq(conversations.userId, userId),
				eq(messages.role, 'user'),
				isNoCopy(),
				gte(messages.createdAt, start),
				lt(messages.createdAt, end)
			)
		)
		.orderBy(asc(messages.createdAt), asc(messages.id));

export async function loadDay(userId: string, day: string, timeZone: string) {
	const range = between(day, day, timeZone);
	const [checkIns, entries, written, reflection] = await Promise.all([
		moodsBetween(userId, range),
		listEntries(userId, { from: day, to: day }),
		writtenBetween(userId, range),
		getDailyReflectionByDate(userId, day)
	]);
	const talks = new Map<
		string,
		{ id: string; title: string | null; messageId: string; count: number }
	>();
	for (const { id, title, messageId } of written) {
		const talk = talks.get(id);
		if (talk) talk.count++;
		else talks.set(id, { id, title, messageId, count: 1 });
	}
	return {
		day,
		isKeptLocal: await isAnyKeptLocal(userId, [...talks.keys()]),
		support:
			checkIns.map(({ note, createdAt }) => supportFor(note, createdAt)).find(Boolean) ??
			(await supportForEntries(entries)),
		checkIns: checkIns.reverse(),
		entries,
		conversations: [...talks.values()],
		reflection: reflection ?? null
	};
}

/** The days of a month (`YYYY-MM`) on which there was anything. */
export async function loadCalendar(userId: string, month: string, timeZone: string) {
	const first = `${month}-01`;
	const last = addDays(`${addDays(first, 31).slice(0, 7)}-01`, -1);
	const range = between(first, last, timeZone);
	const inMonth = <T extends typeof journalEntries.day | typeof dailyReflections.date>(column: T) =>
		and(gte(column, first), lt(column, addDays(last, 1)));
	const [moods, written, entries, reflections] = await Promise.all([
		moodsBetween(userId, range),
		writtenBetween(userId, range),
		db
			.select({ day: journalEntries.day })
			.from(journalEntries)
			.where(and(eq(journalEntries.userId, userId), inMonth(journalEntries.day))),
		db
			.select({ day: dailyReflections.date })
			.from(dailyReflections)
			.where(and(eq(dailyReflections.userId, userId), inMonth(dailyReflections.date)))
	]);

	const days = new Map<
		string,
		{ scores: number[]; feelings: string[]; entries: number; talked: boolean; reflected: boolean }
	>();
	const on = (day: string) => {
		const known = days.get(day);
		if (known) return known;
		const fresh = { scores: [], feelings: [], entries: 0, talked: false, reflected: false };
		days.set(day, fresh);
		return fresh;
	};
	// Newest first, so of two feelings named equally often the later one counts.
	for (const { createdAt, moodScore, moodLabel } of moods) {
		const day = on(dayIn(timeZone, createdAt));
		day.scores.push(moodScore);
		day.feelings.push(moodLabel);
	}
	for (const { at } of written) on(dayIn(timeZone, at)).talked = true;
	for (const { day } of entries) on(day).entries++;
	for (const { day } of reflections) on(day).reflected = true;

	return [...days]
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([day, { scores, feelings, entries, talked, reflected }]) => ({
			day,
			mood: scores.length
				? Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 10) / 10
				: null,
			feeling: mostFrequent(feelings),
			checkIns: scores.length,
			entries,
			talked,
			reflected
		}));
}

function mostFrequent(values: string[]): string | null {
	const counts = new Map<string, number>();
	for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
	return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
