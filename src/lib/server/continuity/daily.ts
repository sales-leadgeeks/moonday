import type { DailyContinuity } from '../../types/continuity';

export type OngoingItem = { id: string; type: string; title: string; updatedAt: Date };

export type DailyContinuityInput = {
	/** Of the latest check-in in the past days, from 1 to 5. */
	stressLevel?: number | null;
	/** Open goals and threads, the most important first. */
	ongoing?: readonly OngoingItem[];
	conversationTitle?: string | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;
/** An open thread is about something near. After this long nobody wants to be asked any more. */
const THREAD_DAYS = 30;

/** A number that is the same all day and one higher the next. */
const dayNumber = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / DAY_MS);

/**
 * Picks one thing to open the day with, from what the user has agreed to. Open threads come before goals.
 * Those take turns by day, so the same question is not asked every morning.
 */
export function chooseDailyContinuity(input: DailyContinuityInput, today: string): DailyContinuity {
	if ((input.stressLevel ?? 0) >= 4) return { source: 'stress' };

	const ongoing = input.ongoing ?? [];
	const oldest = Date.parse(`${today}T00:00:00Z`) - THREAD_DAYS * DAY_MS;
	const threads = ongoing.filter(
		({ type, updatedAt }) => type === 'open_thread' && updatedAt.getTime() >= oldest
	);
	const goals = ongoing.filter(({ type }) => type !== 'open_thread');
	const candidates = threads.length > 0 ? threads : goals;
	const chosen = candidates[dayNumber(today) % candidates.length];
	if (chosen) {
		return {
			source: threads.length > 0 ? 'thread' : 'goal',
			memoryId: chosen.id,
			title: chosen.title
		};
	}
	if (input.conversationTitle) {
		return { source: 'conversation', title: input.conversationTitle };
	}
	return { source: 'check_in' };
}
