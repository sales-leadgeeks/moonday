import { messages } from '../../i18n/define';

const tone = (average: number) => (average >= 1.5 ? 0 : average <= -1.5 ? 2 : 1);

/** The week in plain sentences. Patterns in what was logged, never what somebody "has". */
export const week = messages({
	sparse: {
		en: 'Not enough check-ins this week to say much yet.',
		id: 'Belum cukup catatan minggu ini untuk mengatakan banyak hal.'
	},
	leaned: {
		en: (feelings: string, average: number) =>
			`Your check-ins leaned toward ${feelings}, with the overall tone ${['on the lighter side', 'somewhere around the middle', 'on the heavier side'][tone(average)]}.`,
		id: (feelings, average) =>
			`Catatanmu condong ke ${feelings}, dengan nada keseluruhan ${['cenderung ringan', 'kira-kira di tengah', 'cenderung berat'][tone(average)]}.`
	},
	sat: {
		en: (average: number) =>
			`Your check-ins sat ${['on the lighter side', 'somewhere around the middle', 'on the heavier side'][tone(average)]} this week.`,
		id: (average) =>
			`Catatanmu minggu ini ${['cenderung ringan', 'kira-kira di tengah', 'cenderung berat'][tone(average)]}.`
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
		en: 'This is a pattern in what you logged, not a diagnosis.',
		id: 'Ini pola dari yang kamu catat, bukan diagnosis.'
	}
});
