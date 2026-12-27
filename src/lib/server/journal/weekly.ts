import { formatNumber } from '$lib/i18n';
import { detectCrisisSignals } from '$lib/safety/crisis';
import { say } from '$lib/server/messages';
import { addDays, dayIn } from '../../time/day';

/** The way the language writes it: 3.5 in English, 3,5 in Indonesian. */
const oneDecimal = (value: number) =>
	formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Of the scale from 1 to 5. What is no higher has not "felt heavy". */
const MIDDLE = 3;

export type WeeklyMood = { moodScore: number; stressLevel: number | null; createdAt: Date };
export type WeeklySource = {
	moods: WeeklyMood[];
	goals: Array<{ title: string; content: string }>;
	reflections: Array<{ moodSummary: string | null; suggestedFocus: string | null }>;
	/** Whether a note or a message of the week, or the reflection on a day, was about danger. */
	isDark: boolean;
};

/** The Monday of the week that a moment falls in, where the user is. */
export function startOfWeek(date = new Date(), timeZone = 'UTC'): string {
	const day = dayIn(timeZone, date);
	const weekday = new Date(`${day}T00:00:00Z`).getUTCDay() || 7;
	return addDays(day, 1 - weekday);
}

/** Whether it was about not wanting to live. Then the way to a person comes before any goal, and before any average. */
export const isDarkWeek = ({ isDark, reflections }: WeeklySource) =>
	isDark || reflections.some(({ moodSummary }) => detectCrisisSignals(moodSummary ?? ''));

export function buildWeeklyDraft(source: WeeklySource) {
	const averageMood = source.moods.length
		? source.moods.reduce((total, mood) => total + mood.moodScore, 0) / source.moods.length
		: null;
	const stressValues = source.moods.flatMap((mood) =>
		mood.stressLevel === null ? [] : [mood.stressLevel]
	);
	const averageStress = stressValues.length
		? stressValues.reduce((total, stress) => total + stress, 0) / stressValues.length
		: null;
	// A goal about ending things is nothing to hold up at the end of a week.
	const [goal] = source.goals.filter(
		({ title, content }) => !detectCrisisSignals(`${title}\n${content}`)
	);
	const isDark = isDarkWeek(source);
	const advice = source.reflections[0]?.suggestedFocus;
	const focus = isDark ? say.written.weeklyDangerFocus : goal?.content || advice;

	return {
		summary:
			averageMood === null
				? say.written.weeklyNotEnough
				: say.written.weeklyAverage(oneDecimal(averageMood), source.moods.length),
		// How a day felt is not what helped: the newest one may have been the worst.
		whatHelped: goal && !isDark ? say.written.weeklyGoal(goal.title) : say.written.weeklyNoHelper,
		whatFeltHeavy: isDark
			? say.written.weeklyDanger
			: averageStress === null
				? say.written.weeklyNoStress
				: averageStress > MIDDLE
					? say.written.weeklyStress(oneDecimal(averageStress))
					: say.written.weeklyLittleStress(oneDecimal(averageStress)),
		suggestedFocus: focus || say.written.weeklyFocus
	};
}
