import { say } from '$lib/server/messages';
export type WeeklyMood = { moodScore: number; stressLevel: number | null; createdAt: Date };
export type WeeklySource = {
	moods: WeeklyMood[];
	goals: Array<{ title: string; content: string }>;
	reflections: Array<{ moodSummary: string | null; suggestedFocus: string | null }>;
};

export function startOfWeek(date = new Date()) {
	const value = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
	const weekday = value.getUTCDay() || 7;
	value.setUTCDate(value.getUTCDate() - weekday + 1);
	return value.toISOString().slice(0, 10);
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
	const focus = source.goals[0]?.content || source.reflections[0]?.suggestedFocus || null;

	return {
		summary:
			averageMood === null
				? say.written.weeklyNotEnough
				: say.written.weeklyAverage(averageMood.toFixed(1), source.moods.length),
		whatHelped:
			source.reflections[0]?.moodSummary ||
			(source.goals.length
				? say.written.weeklyGoal(source.goals[0].title)
				: say.written.weeklyNoHelper),
		whatFeltHeavy:
			averageStress === null
				? say.written.weeklyNoStress
				: say.written.weeklyStress(averageStress.toFixed(1)),
		suggestedFocus: focus || say.written.weeklyFocus
	};
}
