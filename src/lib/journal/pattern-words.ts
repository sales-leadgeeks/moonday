import type { DayPart, PatternInsight } from '$lib/types/insights';

const PARTS: Record<DayPart, string> = {
	morning: 'mornings',
	afternoon: 'afternoons',
	evening: 'evenings',
	night: 'nights'
};

/** 0 is Sunday. 4 January 2026 was one. */
const weekdayName = (weekday: number) =>
	new Date(Date.UTC(2026, 0, 4 + weekday)).toLocaleDateString('en', {
		weekday: 'long',
		timeZone: 'UTC'
	});

/**
 * Words for something that may be a pattern: what it could mean, said as a possibility, then what it rests
 * on. `memory` is how the user could keep it, in the same careful tone, for them to change.
 */
export function patternWords(insight: PatternInsight): {
	claim: string;
	basis: string;
	memory: { title: string; content: string };
} {
	const { direction, days, outOf } = insight;
	const mood = direction === 'lighter' ? 'a little lighter' : 'a little heavier';
	const weigh = direction === 'lighter' ? 'lift you a little' : 'weigh on you a little';
	const compared = `your mood was ${direction} than on other days`;
	const share = days === outOf ? 'all' : String(days);
	switch (insight.kind) {
		case 'weekday': {
			const name = `${weekdayName(insight.weekday)}s`;
			return {
				claim: `${name} might be ${mood} for you.`,
				basis: `On ${share} of the ${outOf} ${name}, ${compared}.`,
				memory: { title: name, content: `${name} are often ${mood} for me.` }
			};
		}
		case 'daypart': {
			const name = PARTS[insight.part];
			return {
				claim: `Your ${name} might be ${mood} than the rest of the day.`,
				basis: `On ${share} of the ${outOf} ${name}, your mood was ${direction} than at other times.`,
				memory: {
					title: name.charAt(0).toUpperCase() + name.slice(1),
					content: `My ${name} are often ${mood} than the rest of the day.`
				}
			};
		}
		case 'topic':
			return {
				claim: `“${insight.word}” might ${weigh}.`,
				basis: `You wrote about it on ${outOf} days. On ${share} of them, ${compared}.`,
				memory: {
					title: insight.word.charAt(0).toUpperCase() + insight.word.slice(1),
					content: `When ${insight.word} is on my mind, my days are often ${mood}.`
				}
			};
	}
}
