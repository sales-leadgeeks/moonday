import { messages } from '../define';

export const mood = messages({
	saved: {
		en: 'Check-in saved. MOONDAY will carry this forward.',
		id: 'Tersimpan. MOONDAY akan mengingat ini.'
	},
	howAreYou: { en: 'How are you feeling right now?', id: 'Bagaimana perasaanmu sekarang?' },
	pickClosest: {
		en: 'Pick the closest one. Nuance is welcome.',
		id: 'Pilih yang paling dekat. Tidak harus tepat.'
	},
	mood: { en: 'Mood', id: 'Suasana hati' },
	iFeel: { en: (mood: string) => `I feel ${mood}`, id: (mood) => `Aku merasa ${mood}` },
	save: { en: 'Save check-in', id: 'Simpan catatan' },
	hideDetail: { en: 'Hide detail', id: 'Sembunyikan rincian' },
	addDetail: { en: 'Add detail', id: 'Tambahkan rincian' },
	chooseFirst: { en: 'Choose a mood to save.', id: 'Pilih suasana hati untuk menyimpan.' },
	energy: { en: 'Energy', id: 'Energi' },
	energyLow: { en: 'Drained', id: 'Terkuras' },
	energyHigh: { en: 'Buzzing', id: 'Penuh semangat' },
	stress: { en: 'Stress', id: 'Stres' },
	stressLow: { en: 'At ease', id: 'Santai' },
	stressHigh: { en: 'Stretched thin', id: 'Sangat tertekan' },
	note: { en: 'Note (optional)', id: 'Catatan (opsional)' },
	notePlaceholder: { en: 'Anything on your mind?', id: 'Ada yang sedang kamu pikirkan?' },
	reminder: {
		en: 'A moment for a quick check-in?',
		id: 'Ada waktu sebentar untuk mencatat perasaanmu?'
	}
});
