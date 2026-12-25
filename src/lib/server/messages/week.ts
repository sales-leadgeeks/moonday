import { messages } from '../../i18n/define';

const tone = (average: number) => (average >= 1.5 ? 0 : average <= -1.5 ? 2 : 1);

/** The week in plain sentences. Patterns in what was logged, never what somebody "has". */
export const week = messages({
	sparse: {
		en: 'Not enough check-ins or messages this week to say much yet.',
		id: 'Belum cukup catatan atau pesan minggu ini untuk mengatakan banyak hal.'
	},
	/** The tone of a message is a guess, and a week without a check-in has none to speak of. */
	yourCheckIns: { en: 'Your check-ins', id: 'Catatanmu' },
	yourMessages: { en: 'The tone of your messages', id: 'Nada pesanmu' },
	yourBoth: {
		en: 'Your check-ins and the tone of your messages',
		id: 'Catatan dan nada pesanmu'
	},
	leaned: {
		en: (what: string, feelings: string, average: number) =>
			`${what} leaned toward ${feelings}, with the overall tone ${['on the lighter side', 'somewhere around the middle', 'on the heavier side'][tone(average)]}.`,
		id: (what, feelings, average) =>
			`${what} condong ke ${feelings}, dengan nada keseluruhan ${['cenderung ringan', 'kira-kira di tengah', 'cenderung berat'][tone(average)]}.`
	},
	sat: {
		en: (what: string, average: number) =>
			`${what} sat ${['on the lighter side', 'somewhere around the middle', 'on the heavier side'][tone(average)]} this week.`,
		id: (what, average) =>
			`${what} minggu ini ${['cenderung ringan', 'kira-kira di tengah', 'cenderung berat'][tone(average)]}.`
	},
	same: {
		en: 'Compared with last week, things seemed about the same.',
		id: 'Dibandingkan minggu lalu, rasanya kurang lebih sama.'
	},
	lighter: {
		en: 'Compared with last week, things seemed a little lighter.',
		id: 'Dibandingkan minggu lalu, rasanya sedikit lebih ringan.'
	},
	heavier: {
		en: 'Compared with last week, things seemed a little heavier.',
		id: 'Dibandingkan minggu lalu, rasanya sedikit lebih berat.'
	},
	shift: {
		en: (day: string, isLighter: boolean) =>
			`A noticeable shift around ${day}, when the day felt ${isLighter ? 'lighter' : 'heavier'} than the last one you noted.`,
		id: (day, isLighter) =>
			`Ada perubahan yang terasa sekitar hari ${day}, saat harinya terasa ${isLighter ? 'lebih ringan' : 'lebih berat'} daripada hari terakhir yang kamu catat.`
	},
	notADiagnosis: {
		en: 'This is a pattern in what you wrote and logged, not a diagnosis.',
		id: 'Ini pola dari yang kamu tulis dan catat, bukan diagnosis.'
	}
});
