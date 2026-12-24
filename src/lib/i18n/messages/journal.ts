import { messages } from '../define';

export const journal = messages({
	entryNotDeleted: { en: 'The entry could not be deleted.', id: 'Entri itu tidak bisa dihapus.' },
	yourEntries: { en: 'Your entries', id: 'Entrimu' },
	entriesNotLoaded: { en: 'Your entries could not be loaded.', id: 'Entrimu tidak bisa dimuat.' },
	noEntries: {
		en: 'Nothing here yet. What you save from a reflection comes here, and only here.',
		id: 'Belum ada apa-apa di sini. Yang kamu simpan dari sebuah renungan masuk ke sini, dan hanya ke sini.'
	},
	deleteEntryNamed: {
		en: (name: string) => `Delete entry: ${name}`,
		id: (name) => `Hapus entri: ${name}`
	},
	deleteEntryTitle: { en: 'Delete this entry?', id: 'Hapus entri ini?' },
	deleteEntryNote: {
		en: 'It cannot be brought back, except from a backup you have downloaded.',
		id: 'Entri ini tidak bisa dikembalikan, kecuali dari cadangan yang sudah kamu unduh.'
	},
	day: { en: 'Day', id: 'Hari' },
	week: { en: 'Week', id: 'Minggu' },
	month: { en: 'Month', id: 'Bulan' },
	notLoaded: {
		en: 'Your journal could not be loaded. Please try again in a moment.',
		id: 'Jurnalmu tidak bisa dimuat. Silakan coba lagi sebentar lagi.'
	},
	partNotLoaded: {
		en: 'Part of your journal could not be loaded.',
		id: 'Sebagian jurnalmu tidak bisa dimuat.'
	},
	weeklyFailed: {
		en: 'Could not create the weekly reflection. Please try again.',
		id: 'Renungan mingguan tidak bisa dibuat. Silakan coba lagi.'
	},
	deeperFailed: {
		en: 'Could not reflect on this week right now. Please try again.',
		id: 'Minggu ini belum bisa direnungkan sekarang. Silakan coba lagi.'
	},
	responseFailed: {
		en: 'Could not save that response. Please try again.',
		id: 'Tanggapanmu tidak bisa disimpan. Silakan coba lagi.'
	},
	loggedDays: {
		en: (count: number) => `${count} logged day${count === 1 ? '' : 's'} this week · daily average`,
		id: (count) => `${count} hari tercatat minggu ini · rata-rata harian`
	},
	loggedWeeks: {
		en: (count: number) =>
			`${count} logged week${count === 1 ? '' : 's'} this month · weekly average`,
		id: (count) => `${count} minggu tercatat bulan ini · rata-rata mingguan`
	},
	heading: { en: 'Your inner weather, over time', id: 'Cuaca hatimu, dari waktu ke waktu' },
	intro: {
		en: 'See how your moods have moved, and read the gentle focus points MOONDAY noticed along the way.',
		id: 'Lihat bagaimana suasana hatimu bergerak, dan baca fokus lembut yang MOONDAY perhatikan di sepanjang jalan.'
	},
	weeklyEyebrow: { en: 'This week, tentatively', id: 'Minggu ini, sementara' },
	weeklyNote: {
		en: 'Built from your logged moods, daily reflections, and memories you approved. This is a reflection, not a diagnosis.',
		id: 'Disusun dari suasana hati yang kamu catat, renungan harian, dan ingatan yang kamu setujui. Ini renungan, bukan diagnosis.'
	},
	generating: { en: 'Generating…', id: 'Menyusun…' },
	refreshWeekly: { en: 'Refresh reflection', id: 'Perbarui renungan' },
	generateWeekly: { en: 'Generate weekly reflection', id: 'Buat renungan mingguan' },
	helped: { en: 'What may have helped', id: 'Yang mungkin membantu' },
	heavy: { en: 'What may have felt heavy', id: 'Yang mungkin terasa berat' },
	suggestedFocus: { en: 'Suggested focus', id: 'Saran fokus' },
	yourCorrectionIs: {
		en: (text: string) => `Your correction: ${text}`,
		id: (text) => `Koreksimu: ${text}`
	},
	correctThis: { en: 'Correct this', id: 'Koreksi ini' },
	dismissInsight: { en: 'Dismiss insight', id: 'Tutup renungan ini' },
	weekOf: { en: (day: string) => `Week of ${day}`, id: (day) => `Minggu mulai ${day}` },
	correctionPlaceholder: {
		en: 'What should MOONDAY understand differently?',
		id: 'Apa yang sebaiknya MOONDAY pahami dengan cara lain?'
	},
	yourCorrection: { en: 'Your correction', id: 'Koreksimu' },
	saveCorrection: { en: 'Save correction', id: 'Simpan koreksi' },
	weeklyDismissed: {
		en: 'You dismissed this week’s reflection. You can generate a new one whenever it would be useful.',
		id: 'Kamu menutup renungan minggu ini. Kamu bisa membuat yang baru kapan pun terasa berguna.'
	},
	noWeekly: {
		en: 'No weekly reflection yet. A few check-ins or conversations give MOONDAY something to reflect on.',
		id: 'Belum ada renungan mingguan. Beberapa catatan atau percakapan memberi MOONDAY bahan untuk merenung.'
	},
	weatherThisWeek: { en: 'Emotional weather this week', id: 'Cuaca hati minggu ini' },
	averageMood: { en: 'Average mood', id: 'Rata-rata suasana hati' },
	frequentFeelings: { en: 'Most frequent feelings', id: 'Perasaan yang paling sering' },
	noticeableShifts: { en: 'Noticeable shifts', id: 'Perubahan yang terasa' },
	shift: {
		en: (day: string, from: string, to: string, isLighter: boolean) =>
			`Around ${day}: ${from} to ${to}, ${isLighter ? 'lighter' : 'heavier'} than the day before`,
		id: (day, from, to, isLighter) =>
			`Sekitar ${day}: ${from} ke ${to}, ${isLighter ? 'lebih ringan' : 'lebih berat'} dari hari sebelumnya`
	},
	writtenFromNumbers: {
		en: 'Written by MOONDAY from this week’s numbers only.',
		id: 'Ditulis MOONDAY hanya dari angka minggu ini.'
	},
	keptSimple: {
		en: 'MOONDAY kept the simple summary this time.',
		id: 'Kali ini MOONDAY memakai ringkasan sederhana.'
	},
	reflecting: { en: 'Reflecting…', id: 'Merenung…' },
	reflectDeeper: { en: 'Reflect a little deeper', id: 'Renungkan sedikit lebih dalam' },
	basedOn: {
		en: 'Based on your check-ins and chat tone. A pattern, not a diagnosis.',
		id: 'Berdasarkan catatan suasana hatimu dan nada obrolanmu. Sebuah pola, bukan diagnosis.'
	},
	moodTrend: { en: 'Mood trend', id: 'Tren suasana hati' },
	trendScale: {
		en: (what: string) => `${what} · −5 to 5 scale`,
		id: (what) => `${what} · skala −5 sampai 5`
	},
	trendRange: { en: 'Mood trend range', id: 'Rentang tren suasana hati' },
	lighter: { en: 'Lighter', id: 'Lebih ringan' },
	heavier: { en: 'Heavier', id: 'Lebih berat' },
	trendPoint: {
		en: (when: string, score: string, count: number) =>
			`${when}: ${score} mood score · ${count} check-in${count === 1 ? '' : 's'}`,
		id: (when, score, count) => `${when}: suasana hati ${score} · ${count} catatan`
	},
	noTrend_day: { en: 'No check-ins today.', id: 'Belum ada catatan hari ini.' },
	noTrend_week: { en: 'No check-ins this week.', id: 'Belum ada catatan minggu ini.' },
	noTrend_month: { en: 'No check-ins this month.', id: 'Belum ada catatan bulan ini.' },
	noTrendNote: {
		en: 'Try another range, or add a mood check-in from Home.',
		id: 'Coba rentang lain, atau tambahkan catatan suasana hati dari Beranda.'
	},
	moodMoons: { en: 'Mood moons', id: 'Bulan suasana hati' },
	moonOf: {
		en: (when: string, mood: string, score: string) => `${when}: ${mood}, score ${score}`,
		id: (when, mood, score) => `${when}: ${mood}, nilai ${score}`
	},
	moonNote: {
		en: "Each moon shows that day's strongest feeling.",
		id: 'Setiap bulan menunjukkan perasaan terkuat pada hari itu.'
	},
	dailyReflections: { en: 'Daily reflections', id: 'Renungan harian' },
	reflection: { en: 'Reflection', id: 'Renungan' },
	emotionalSummary: { en: 'Emotional summary', id: 'Ringkasan perasaan' },
	highlights: { en: 'Highlights and events', id: 'Hal yang menonjol' },
	noDaily: {
		en: 'No daily reflections yet. Generate one after a mood check-in or a meaningful conversation.',
		id: 'Belum ada renungan harian. Buat satu setelah catatan suasana hati atau percakapan yang bermakna.'
	},
	todaysCheckIns: {
		en: (count: number) => `${count} individual check-in${count === 1 ? '' : 's'} today`,
		id: (count) => `${count} catatan hari ini`
	},
	entryGone: { en: 'That entry is not there any more.', id: 'Entri itu sudah tidak ada.' }
});
