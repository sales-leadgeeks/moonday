import { currentLocale, formatDate, type Locale } from '$lib/i18n';
import type { DayPart, PatternInsight } from '$lib/types/insights';

type PatternWords = {
	claim: string;
	basis: string;
	memory: { title: string; content: string };
};

const PARTS: Record<Locale, Record<DayPart, string>> = {
	en: { morning: 'mornings', afternoon: 'afternoons', evening: 'evenings', night: 'nights' },
	id: { morning: 'pagi hari', afternoon: 'siang hari', evening: 'sore hari', night: 'malam hari' }
};

/** 0 is Sunday. 4 January 2026 was one. */
const weekdayName = (weekday: number) =>
	formatDate(Date.UTC(2026, 0, 4 + weekday), { weekday: 'long', timeZone: 'UTC' });

const capitalized = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

function inEnglish(insight: PatternInsight): PatternWords {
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
			const name = PARTS.en[insight.part];
			return {
				claim: `Your ${name} might be ${mood} than the rest of the day.`,
				basis: `On ${share} of the ${outOf} ${name}, your mood was ${direction} than at other times.`,
				memory: {
					title: capitalized(name),
					content: `My ${name} are often ${mood} than the rest of the day.`
				}
			};
		}
		case 'topic':
			return {
				claim: `“${insight.word}” might ${weigh}.`,
				basis: `You wrote about it on ${outOf} days. On ${share} of them, ${compared}.`,
				memory: {
					title: capitalized(insight.word),
					content: `When ${insight.word} is on my mind, my days are often ${mood}.`
				}
			};
	}
}

function inIndonesian(insight: PatternInsight): PatternWords {
	const { direction, days, outOf } = insight;
	const lighter = direction === 'lighter';
	const mood = lighter ? 'sedikit lebih ringan' : 'sedikit lebih berat';
	const compared = `suasana hatimu ${lighter ? 'lebih ringan' : 'lebih berat'} daripada hari lain`;
	const share = days === outOf ? 'semua' : `${days} dari`;
	switch (insight.kind) {
		case 'weekday': {
			const name = `hari ${weekdayName(insight.weekday)}`;
			return {
				claim: `${capitalized(name)} mungkin ${mood} buatmu.`,
				basis: `Pada ${share} ${outOf} ${name}, ${compared}.`,
				memory: { title: capitalized(name), content: `${capitalized(name)} sering ${mood} buatku.` }
			};
		}
		case 'daypart': {
			const name = PARTS.id[insight.part];
			return {
				claim: `${capitalized(name)} mungkin ${mood} buatmu daripada waktu lainnya.`,
				basis: `Pada ${share} ${outOf} ${name}, suasana hatimu ${lighter ? 'lebih ringan' : 'lebih berat'} daripada waktu lain.`,
				memory: {
					title: capitalized(name),
					content: `${capitalized(name)} sering ${mood} buatku daripada waktu lainnya.`
				}
			};
		}
		case 'topic':
			return {
				claim: `“${insight.word}” mungkin ${lighter ? 'sedikit meringankanmu' : 'sedikit membebanimu'}.`,
				basis: `Kamu menulis tentang ini pada ${outOf} hari. Pada ${days === outOf ? 'semuanya' : `${days} di antaranya`}, ${compared}.`,
				memory: {
					title: capitalized(insight.word),
					content: `Saat ${insight.word} ada di pikiranku, hariku sering ${mood}.`
				}
			};
	}
}

/**
 * Words for something that may be a pattern: what it could mean, said as a possibility, then what it rests
 * on. `memory` is how the user could keep it, in the same careful tone, for them to change.
 */
export const patternWords = (insight: PatternInsight): PatternWords =>
	currentLocale() === 'id' ? inIndonesian(insight) : inEnglish(insight);
