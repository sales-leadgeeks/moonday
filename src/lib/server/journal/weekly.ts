import { detectCrisisSignals } from '$lib/safety/crisis';
import { say } from '$lib/server/messages';
import { addDays, dayIn } from '../../time/day';

export type WeeklyMood = { moodScore: number; stressLevel: number | null; createdAt: Date };
export type WeeklySource = {
	moods: WeeklyMood[];
	goals: Array<{ title: string; content: string }>;
	reflections: Array<{ moodSummary: string | null; suggestedFocus: string | null }>;
};

/** The Monday of the week that a moment falls in, where the user is. */
export function startOfWeek(date = new Date(), timeZone = 'UTC'): string {
	const day = dayIn(timeZone, date);
	const weekday = new Date(`${day}T00:00:00Z`).getUTCDay() || 7;
	return addDays(day, 1 - weekday);
}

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
	const focus = goal?.content || source.reflections[0]?.suggestedFocus || null;

	return {
		summary:
			averageMood === null
				? say.written.weeklyNotEnough
				: say.written.weeklyAverage(averageMood.toFixed(1), source.moods.length),
		whatHelped:
			source.reflections[0]?.moodSummary ||
			(goal ? say.written.weeklyGoal(goal.title) : say.written.weeklyNoHelper),
		whatFeltHeavy:
			averageStress === null
				? say.written.weeklyNoStress
				: say.written.weeklyStress(averageStress.toFixed(1)),
		suggestedFocus: focus || say.written.weeklyFocus
	};
}
