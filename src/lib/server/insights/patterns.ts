import { detectCrisisSignals } from '../../safety/crisis';
import { beginningAndEnd } from '../../safety/support';
import { meaningfulWords } from '../../text/words';
import { addDays } from '../../time/day';
import type { DayPart, PatternInsight, PatternReport, PatternSubject } from '../../types/insights';

/**
 * Looks for what may go together with a lighter or heavier mood: a weekday, a time of day, something the
 * user keeps writing about. Plain arithmetic on their own check-ins and messages, no AI service.
 *
 * It would rather say nothing than something that is chance. Every pattern needs enough days, a clear
 * difference and most of the days pointing the same way. And because many things are compared at once, some
 * of them always look special by luck; a pattern counts only if luck would hardly ever produce one like it
 * among all of them. `patterns.test.ts` checks that on random moods.
 */
export type MoodPoint = {
	/** The user's calendar day and hour. */
	day: string;
	hour: number;
	/** From -5 to 5. */
	score: number;
	text: string;
};

/** Below this many days there is no "usual" to compare with. */
export const DAYS_NEEDED = 14;
/** How many days have to show a pattern. */
const MIN_DAYS = { weekday: 4, daypart: 8, topic: 6 } as const;
/** On the scale from -5 to 5. */
const MIN_DIFFERENCE = 1;
const MIN_AGREEMENT = 0.75;
/** How often luck alone may show anybody a pattern, whatever it is about. */
const MAX_LUCK = 0.05;
const MAX_INSIGHTS = 3;
const MAX_EVIDENCE = 8;

const round = (value: number) => Math.round(value * 10) / 10;
const mean = (values: readonly number[]) =>
	values.reduce((sum, value) => sum + value, 0) / values.length;
const variance = (values: readonly number[], average: number) =>
	values.reduce((sum, value) => sum + (value - average) ** 2, 0) / Math.max(1, values.length - 1);

export function dayPart(hour: number): DayPart {
	if (hour < 5) return 'night';
	if (hour < 12) return 'morning';
	if (hour < 17) return 'afternoon';
	return hour < 22 ? 'evening' : 'night';
}

/** One value per day, so that a day with forty messages counts for no more than one with a check-in. */
function perDay(points: readonly MoodPoint[]): Map<string, number> {
	const scores = new Map<string, number[]>();
	for (const { day, score } of points) {
		const own = scores.get(day);
		if (own) own.push(score);
		else scores.set(day, [score]);
	}
	return new Map([...scores].map(([day, values]) => [day, mean(values)]));
}

/** How much a day is like the one before it, from 0 to 1. Neighbours only, because days can be missing. */
function persistence(series: ReadonlyMap<string, number>): number {
	const average = mean([...series.values()]);
	let together = 0;
	let pairs = 0;
	for (const [day, value] of series) {
		const before = series.get(addDays(day, -1));
		if (before === undefined) continue;
		together += (value - average) * (before - average);
		pairs++;
	}
	const spread = variance([...series.values()], average);
	if (pairs < 5 || spread === 0) return 0;
	const found = together / pairs / spread;
	// A short series always looks a little less persistent than it is.
	return Math.min(0.95, Math.max(0, found + (1 + 3 * found) / pairs));
}

/**
 * How many days it takes to say as much as one day that stands for itself. Moods come in stretches, and so
 * does what people write about: ten days about a move in one bad fortnight are not ten separate hints.
 */
function daysPerHint(having: ReadonlyMap<string, number>, days: ReadonlyMap<string, number>) {
	const inside = mean([...having.values()]);
	const outside = mean(without(days, having));
	const isInside = new Map([...days].map(([day]) => [day, having.has(day) ? 1 : 0]));
	// What the pattern itself explains is not persistence.
	const rest = new Map(
		[...days].map(([day, score]) => [day, score - (having.has(day) ? inside : outside)])
	);
	const both = persistence(isInside) * persistence(rest);
	return (1 + both) / (1 - both);
}

/**
 * How likely a difference this large is by luck (a two-sided t-test). The t value is turned into a
 * normal one (Wallace) and that into a probability by its tail, which is exact enough where it matters.
 */
function chanceOf(a: readonly number[], b: readonly number[], perHint: number): number {
	const [averageA, averageB] = [mean(a), mean(b)];
	// Never less than a small spread: five identical days are not proof of anything.
	const errorA = (Math.max(0.25, variance(a, averageA)) * perHint) / a.length;
	const errorB = (Math.max(0.25, variance(b, averageB)) * perHint) / b.length;
	const t = Math.abs(averageA - averageB) / Math.sqrt(errorA + errorB);
	// As few degrees of freedom as either side has: strict where there are few days.
	const freedom = Math.max(1, Math.min(a.length, b.length) / perHint - 1);
	const z =
		((8 * freedom + 1) / (8 * freedom + 3)) * Math.sqrt(freedom * Math.log(1 + t ** 2 / freedom));
	return z < 1 ? 1 : Math.min(1, (Math.exp(-(z ** 2) / 2) * Math.sqrt(2 / Math.PI)) / z);
}

type Candidate = PatternInsight & { chance: number };

const keyOf = (subject: PatternSubject, name: string, direction: string) =>
	`${subject.kind}:${name}:${direction}`;

/** Compares the days that have something with the days that do not. */
function compare(
	subject: PatternSubject,
	name: string,
	having: Map<string, number>,
	others: number[],
	days: ReadonlyMap<string, number>
): Candidate | 'too few days' | 'nothing' {
	const scores = [...having.values()];
	const enough = MIN_DAYS[subject.kind];
	if (scores.length < enough || others.length < enough) return 'too few days';
	const average = mean(scores);
	const otherwise = mean(others);
	const difference = average - otherwise;
	if (Math.abs(difference) < MIN_DIFFERENCE) return 'nothing';

	const direction = difference > 0 ? 'lighter' : 'heavier';
	const agreeing = [...having].filter(([, score]) =>
		direction === 'lighter' ? score > otherwise : score < otherwise
	);
	if (agreeing.length / scores.length < MIN_AGREEMENT) return 'nothing';

	return {
		...subject,
		key: keyOf(subject, name, direction),
		direction,
		days: agreeing.length,
		outOf: scores.length,
		average: round(average),
		otherwise: round(otherwise),
		evidence: agreeing
			.map(([day]) => day)
			.sort()
			.reverse()
			.slice(0, MAX_EVIDENCE),
		chance: chanceOf(scores, others, daysPerHint(having, days))
	};
}

const without = (days: ReadonlyMap<string, number>, left: ReadonlyMap<string, number>) =>
	[...days].filter(([day]) => !left.has(day)).map(([, score]) => score);

function weekdayPatterns(days: ReadonlyMap<string, number>) {
	return Array.from({ length: 7 }, (_, weekday) => {
		const having = new Map(
			[...days].filter(([day]) => new Date(`${day}T00:00:00Z`).getUTCDay() === weekday)
		);
		return compare(
			{ kind: 'weekday', weekday },
			String(weekday),
			having,
			without(days, having),
			days
		);
	});
}

function dayPartPatterns(points: readonly MoodPoint[], days: ReadonlyMap<string, number>) {
	return (['morning', 'afternoon', 'evening', 'night'] as const).map((part) => {
		const having = perDay(points.filter(({ hour }) => dayPart(hour) === part));
		const others = perDay(points.filter(({ hour }) => dayPart(hour) !== part));
		return compare({ kind: 'daypart', part }, part, having, [...others.values()], days);
	});
}

/** A text with what it is about, by the key that forms and translations of a word share. */
type Talk = MoodPoint & { subjects: Map<string, string> };

function talkOf(points: readonly MoodPoint[]): Talk[] {
	return points
		.filter(({ text }) => text.trim())
		.map((point) => {
			const words = meaningfulWords(point.text)
				// A name or a thing, not a number or a stray syllable.
				.filter(({ key }) => key.length >= 3 && !/\d/.test(key))
				.map(({ key, written }) => [key, written] as const);
			return { ...point, subjects: new Map(words) };
		});
}

function topicPatterns(talk: readonly Talk[], days: ReadonlyMap<string, number>) {
	const topics = new Map<string, Talk[]>();
	for (const point of talk) {
		for (const key of point.subjects.keys()) {
			const own = topics.get(key);
			if (own) own.push(point);
			else topics.set(key, [point]);
		}
	}
	return [...topics].map(([key, own]) => {
		const having = perDay(own);
		const written = new Map<string, number>();
		for (const { subjects } of own) {
			const word = subjects.get(key)!;
			written.set(word, (written.get(word) ?? 0) + 1);
		}
		const [[word]] = [...written].sort((a, b) => b[1] - a[1]);
		return compare({ kind: 'topic', word }, key, having, without(days, having), days);
	});
}

const isComparison = <T>(result: T | 'too few days'): result is T => result !== 'too few days';

/** Which of what was compared luck would hardly ever produce. The more is compared, the more special it has to be. */
const beyondLuck = (compared: ReadonlyArray<Candidate | 'nothing'>) =>
	compared
		.filter((result) => result !== 'nothing')
		.filter(({ chance }) => chance * compared.length <= MAX_LUCK);

const CHECKS_AT_ONCE = 10;

/** The texts in which somebody may be in danger. It takes a while, so other requests get their turn. */
async function inDanger(talk: readonly Talk[]): Promise<Set<Talk>> {
	const found = new Set<Talk>();
	for (const [index, point] of talk.entries()) {
		if (index % CHECKS_AT_ONCE === CHECKS_AT_ONCE - 1) {
			await new Promise((resolve) => setImmediate(resolve));
		}
		if (detectCrisisSignals(beginningAndEnd(point.text))) found.add(point);
	}
	return found;
}

export async function findPatterns(
	points: readonly MoodPoint[],
	dismissed: ReadonlySet<string> = new Set()
): Promise<PatternReport> {
	const days = perDay(points);
	const report = { daysSeen: days.size, daysNeeded: DAYS_NEEDED };
	if (days.size < DAYS_NEEDED) return { ...report, insights: [] };

	const others = [...weekdayPatterns(days), ...dayPartPatterns(points, days)];
	let talk = talkOf(points);
	let patterns: Candidate[];
	const checked = new Set<Talk>();
	for (;;) {
		patterns = beyondLuck([...others, ...topicPatterns(talk, days)].filter(isComparison));
		// A message about danger is not a "topic". What it needs is people, not statistics. Only the texts
		// behind a topic that would be shown are checked, because that takes longer than all of the rest.
		const topics = patterns.flatMap(({ kind, key }) => (kind === 'topic' ? key.split(':')[1] : []));
		const behind = talk.filter(
			(point) => !checked.has(point) && topics.some((topic) => point.subjects.has(topic))
		);
		for (const point of behind) checked.add(point);
		const danger = await inDanger(behind);
		if (danger.size === 0) break;
		talk = talk.filter((point) => !danger.has(point));
	}
	const insights = patterns
		.filter(({ key }) => !dismissed.has(key))
		.sort((a, b) => a.chance - b.chance)
		// Two words that always come together are one pattern.
		.filter(
			(insight, index, all) =>
				insight.kind !== 'topic' ||
				!all
					.slice(0, index)
					.some(
						(earlier) =>
							earlier.kind === 'topic' && earlier.evidence.join() === insight.evidence.join()
					)
		)
		.slice(0, MAX_INSIGHTS)
		.map(({ chance: _chance, ...insight }) => {
			void _chance;
			return insight;
		});
	return { ...report, insights };
}
