/**
 * Deterministic, tentative narrative templates for the weekly emotion summary.
 *
 * Pure. The wording describes patterns in what the user logged, never what the
 * user "has": every template must pass `matchesDiagnosticLanguage`
 * (asserted in `src/tests/emotion.summarize.test.ts`).
 */
import { formatDate, formatList, t } from '$lib/i18n';
import { say } from '$lib/server/messages';

/** Fewer data points than this takes the sparse branch. */
export const MIN_NARRATIVE_POINTS = 3;

export type NarrativeInput = {
	sampleSize: { moods: number; messages: number };
	averageMood: number | null;
	delta: number | null;
	topEmotions: { label: string; count: number; share: number }[];
	notableShifts: { date: string; from: number; to: number; change: number }[];
};

/** Weekday name of a `YYYY-MM-DD` date, read in UTC like `startOfWeek`. */
export function weekdayName(date: string): string {
	const day = new Date(`${date}T00:00:00.000Z`);
	return Number.isNaN(day.getTime()) ? date : formatDate(day, { weekday: 'long', timeZone: 'UTC' });
}

const feelingOf = (label: string): string =>
	(t.emotions as Record<string, string>)[label.toLowerCase()] ?? label;

export function buildEmotionNarrative(input: NarrativeInput): string {
	const { moods, messages } = input.sampleSize;
	if (moods + messages < MIN_NARRATIVE_POINTS || input.averageMood === null) {
		return say.week.sparse;
	}
	const { yourMessages, yourCheckIns, yourBoth } = say.week;
	const what = moods === 0 ? yourMessages : messages === 0 ? yourCheckIns : yourBoth;

	const sentences: string[] = [];
	const feelings = input.topEmotions.map(({ label }) => feelingOf(label).toLowerCase());
	sentences.push(
		feelings.length
			? say.week.leaned(what, formatList(feelings, 'and'), input.averageMood)
			: say.week.sat(what, input.averageMood)
	);
	if (input.delta !== null) {
		if (Math.abs(input.delta) < 0.5) sentences.push(say.week.same);
		else sentences.push(input.delta > 0 ? say.week.lighter : say.week.heavier);
	}
	const [biggest] = [...input.notableShifts].sort(
		(a, b) => Math.abs(b.change) - Math.abs(a.change)
	);
	if (biggest) sentences.push(say.week.shift(weekdayName(biggest.date), biggest.change > 0));
	sentences.push(say.week.notADiagnosis);
	return sentences.join(' ');
}
