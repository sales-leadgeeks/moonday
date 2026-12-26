import { messages } from '../define';

export const journal = messages({
	entryNotDeleted: { en: 'The entry could not be deleted.', id: 'Entri itu tidak bisa dihapus.' },
	yourEntries: { en: 'Your entries', id: 'Entrimu' },
	entriesNotLoaded: { en: 'Your entries could not be loaded.', id: 'Entrimu tidak bisa dimuat.' },
	noEntries: {
		en: 'Nothing here yet. What you write or save from a reflection comes here, and only here.',
		id: 'Belum ada apa-apa di sini. Yang kamu tulis atau simpan dari sebuah renungan masuk ke sini, dan hanya ke sini.'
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
	averageMood: {
		en: 'Average mood, with the tone of your messages',
		id: 'Rata-rata suasana hati, termasuk nada pesanmu'
	},
	frequentFeelings: { en: 'Most frequent feelings', id: 'Perasaan yang paling sering' },
	noticeableShifts: { en: 'Noticeable shifts', id: 'Perubahan yang terasa' },
	shift: {
		en: (day: string, from: string, to: string, isLighter: boolean) =>
			`Around ${day}: ${from} to ${to}, ${isLighter ? 'lighter' : 'heavier'} than the last day you noted`,
		id: (day, from, to, isLighter) =>
			`Sekitar ${day}: ${from} ke ${to}, ${isLighter ? 'lebih ringan' : 'lebih berat'} dari hari terakhir yang kamu catat`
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
	weekGoesTo: {
		en: (service: string) => `Only these numbers go to ${service} for it.`,
		id: (service) => `Hanya angka-angka ini yang dikirim ke ${service}.`
	},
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
	moonNote_day: {
		en: 'Each moon is one check-in.',
		id: 'Tiap gambar bulan adalah satu catatan.'
	},
	moonNote_week: {
		en: "Each moon shows that day's strongest feeling.",
		id: 'Tiap gambar bulan menunjukkan perasaan terkuat pada hari itu.'
	},
	moonNote_month: {
		en: "Each moon shows that week's strongest feeling.",
		id: 'Tiap gambar bulan menunjukkan perasaan terkuat pada minggu itu.'
	},
	dailyReflections: { en: 'Daily reflections', id: 'Renungan harian' },
	reflection: { en: 'Reflection', id: 'Renungan' },
	emotionalSummary: { en: 'Emotional summary', id: 'Ringkasan perasaan' },
	highlights: { en: 'Highlights and events', id: 'Hal yang menonjol' },
	noDaily: {
		en: 'No daily reflections yet. You can ask for one on the page of a day with a check-in or a conversation.',
		id: 'Belum ada renungan harian. Kamu bisa memintanya di halaman sebuah hari yang ada catatan suasana hati atau percakapannya.'
	},
	todaysCheckIns: {
		en: (count: number) => `${count} individual check-in${count === 1 ? '' : 's'} today`,
		id: (count) => `${count} catatan hari ini`
	},
	somethingGone: {
		en: 'What you were looking for is no longer there.',
		id: 'Yang kamu cari sudah tidak ada.'
	},
	changedElsewhere: {
		en: 'This entry was also changed somewhere else, on another device or in another tab. Nothing is lost; what should stay?',
		id: 'Entri ini juga diubah di tempat lain, di perangkat atau tab lain. Tidak ada yang hilang; mana yang mau disimpan?'
	},
	otherVersion: { en: 'The other version', id: 'Versi yang lain' },
	keepBoth: { en: 'Keep both', id: 'Simpan keduanya' },
	keepThis: { en: 'Only what is here', id: 'Hanya yang di sini' },
	takeOther: { en: 'Only the other one', id: 'Hanya yang lain' },
	entryGone: { en: 'That entry is not there any more.', id: 'Entri itu sudah tidak ada.' },
	sameAsLast: { en: 'about the same as last week', id: 'kurang lebih sama dengan minggu lalu' },
	lighterThanLast: {
		en: 'a little lighter than last week',
		id: 'sedikit lebih ringan dari minggu lalu'
	},
	heavierThanLast: {
		en: 'a little heavier than last week',
		id: 'sedikit lebih berat dari minggu lalu'
	},
	weekNotLoaded: { en: 'This week could not be loaded.', id: 'Minggu ini tidak bisa dimuat.' },
	trendNotLoaded: {
		en: 'Your check-ins could not be loaded.',
		id: 'Catatan suasana hatimu tidak bisa dimuat.'
	},
	reflectionsNotLoaded: {
		en: 'The daily reflections could not be loaded.',
		id: 'Renungan harian tidak bisa dimuat.'
	},
	monthNotLoaded: { en: 'This month could not be loaded.', id: 'Bulan ini tidak bisa dimuat.' },
	dayNotLoaded: { en: 'This day could not be loaded.', id: 'Hari ini tidak bisa dimuat.' },
	entryNotLoaded: { en: 'Your entry could not be loaded.', id: 'Entrimu tidak bisa dimuat.' },
	today: { en: 'Today', id: 'Hari ini' },
	notFinished: { en: 'Not finished yet', id: 'Belum selesai' },
	editEntryNamed: {
		en: (name: string) => `Edit entry: ${name}`,
		id: (name) => `Ubah entri: ${name}`
	},
	feltThen: { en: (feeling: string) => `Felt ${feeling}`, id: (feeling) => `Merasa ${feeling}` },
	previousMonth: { en: 'Previous month', id: 'Bulan sebelumnya' },
	nextMonth: { en: 'Next month', id: 'Bulan berikutnya' },
	legendWritten: { en: 'Journal entry', id: 'Entri jurnal' },
	talked: { en: 'talked with MOONDAY', id: 'mengobrol dengan MOONDAY' },
	noSuchDay: { en: 'There is no such day.', id: 'Hari itu tidak ada.' },
	notYet: { en: 'That day has not come yet.', id: 'Hari itu belum tiba.' },
	otherDays: { en: 'Other days', id: 'Hari lain' },
	dayBefore: { en: 'The day before', id: 'Hari sebelumnya' },
	dayAfter: { en: 'The day after', id: 'Hari sesudahnya' },
	writeAboutDay: { en: 'Write about this day', id: 'Menulis tentang hari itu' },
	emptyToday: {
		en: 'Nothing here yet today. A check-in, a few lines or a conversation will show up here.',
		id: 'Belum ada apa-apa hari ini. Catatan suasana hati, beberapa baris tulisan, atau percakapan akan muncul di sini.'
	},
	emptyDay: {
		en: 'Nothing was noted on this day. If you remember something, you can still write it down.',
		id: 'Tidak ada yang dicatat pada hari itu. Kalau kamu ingat sesuatu, kamu masih bisa menuliskannya.'
	},
	howItFelt: { en: 'How it felt', id: 'Bagaimana rasanya' },
	talkedAbout: { en: 'Conversations', id: 'Percakapan' },
	moondayReflects: { en: 'A reflection by MOONDAY', id: 'Renungan dari MOONDAY' },
	reflectOnDay: { en: 'Let MOONDAY reflect on this day', id: 'Minta MOONDAY merenungkan hari itu' },
	reflectAgain: { en: 'Write it again', id: 'Tulis ulang' },
	reflectionGoesTo: {
		en: (service: string) =>
			`Your check-ins with their notes and the messages of this day go to ${service} for it. Journal entries never do.`,
		id: (service) =>
			`Catatan suasana hati beserta keterangannya dan pesan pada hari itu dikirim ke ${service}. Entri jurnal tidak pernah.`
	},
	reflectionStays: {
		en: 'Some of this day was written for the model on your own machine, which is not set up any more. To let somebody else read it, choose them under Settings → AI service.',
		id: 'Sebagian dari hari itu ditulis untuk model di mesinmu sendiri, yang sudah tidak disiapkan. Kalau yang lain boleh membacanya, pilih di Pengaturan → Layanan AI.'
	},
	dayNotReflected: {
		en: 'This day could not be reflected on. Please try again.',
		id: 'Hari itu belum bisa direnungkan. Silakan coba lagi.'
	},
	deleteCheckIn: {
		en: (feeling: string, time: string) => `Delete check-in: ${feeling}, ${time}`,
		id: (feeling, time) => `Hapus catatan: ${feeling}, ${time}`
	},
	deleteCheckInTitle: { en: 'Delete this check-in?', id: 'Hapus catatan ini?' },
	deleteReflectionTitle: { en: 'Delete this reflection?', id: 'Hapus renungan ini?' },
	titleOptional: { en: 'Title, if you like', id: 'Judul, kalau mau' },
	yourWords: { en: 'Your words', id: 'Kata-katamu' },
	writePlaceholder: {
		en: 'Whatever is there. It does not have to be good.',
		id: 'Apa pun yang ada. Tidak harus bagus.'
	},
	dayOfEntry: { en: 'Day', id: 'Hari' },
	aboutMood: { en: 'Goes with a check-in', id: 'Terkait catatan suasana hati' },
	aboutConversation: { en: 'Goes with a conversation', id: 'Terkait percakapan' },
	aboutNothing: { en: 'None', id: 'Tidak ada' },
	done: { en: 'Done', id: 'Selesai' },
	savesByItself: {
		en: 'Saves by itself while you write.',
		id: 'Tersimpan sendiri selama kamu menulis.'
	},
	notDecided: {
		en: 'Kept in this browser until you have chosen a version above.',
		id: 'Disimpan di browser ini sampai kamu memilih versi di atas.'
	},
	savedByItself: { en: 'Saved.', id: 'Tersimpan.' },
	notSavedYet: {
		en: 'MOONDAY cannot be reached, so your latest words are only in this browser. It keeps trying.',
		id: 'MOONDAY tidak bisa dihubungi, jadi kata-kata terakhirmu hanya ada di browser ini. Ia terus mencoba.'
	},
	nobodyReads: {
		en: 'Only for you. No AI service sees journal entries.',
		id: 'Hanya untukmu. Tidak ada layanan AI yang melihat entri jurnal.'
	},
	leaveTitle: { en: 'Leave before it is saved?', id: 'Pergi sebelum tersimpan?' },
	leaveNote: {
		en: 'MOONDAY cannot be reached. Your latest words stay in this browser for a week. You find them in the journal, under “Not finished yet”.',
		id: 'MOONDAY tidak bisa dihubungi. Kata-kata terakhirmu tetap di browser ini selama seminggu. Kamu menemukannya di jurnal, di bagian “Belum selesai”.'
	},
	onlyHere: { en: 'only in this browser so far', id: 'baru ada di browser ini' },
	savedAsNew: {
		en: 'This entry is not on the server. Your words are saved as a new one.',
		id: 'Entri ini tidak ada di server. Kata-katamu disimpan sebagai entri baru.'
	},
	leaveAnyway: { en: 'Leave', id: 'Pergi' },
	stayHere: { en: 'Stay here', id: 'Tetap di sini' }
});
