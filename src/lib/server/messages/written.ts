import { messages } from '../../i18n/define';

export const written = messages({
	nothingToSumUp: { en: 'There is nothing to sum up yet.', id: 'Belum ada yang bisa dirangkum.' },
	quietDayMood: {
		en: 'A quiet, reflective day with no logs.',
		id: 'Hari yang tenang tanpa catatan.'
	},
	quietDaySummary: {
		en: 'No mood logs or chat history were recorded today. Take some time to check in when you are ready.',
		id: 'Tidak ada catatan suasana hati atau percakapan hari ini. Catat keadaanmu kapan pun kamu siap.'
	},
	quietDayEvents: {
		en: 'No recorded events or conversations.',
		id: 'Tidak ada peristiwa atau percakapan yang tercatat.'
	},
	quietDayFocus: {
		en: 'Nothing in particular. The next day may simply begin.',
		id: 'Tidak ada yang khusus. Hari berikutnya boleh dimulai begitu saja.'
	},
	writtenDayMood: {
		en: 'A day you wrote about in your journal.',
		id: 'Hari yang kamu tulis di jurnalmu.'
	},
	writtenDaySummary: {
		en: 'What you wrote stays in your journal. It is not sent to an AI service, so it is not summed up here.',
		id: 'Tulisanmu tetap di jurnalmu dan tidak dikirim ke layanan AI, jadi tidak dirangkum di sini.'
	},
	writtenDayEvents: {
		en: 'Your own words are with this day.',
		id: 'Kata-katamu sendiri ada di hari itu.'
	},
	neutralMood: { en: 'A day for reflecting.', id: 'Hari untuk merenung.' },
	neutralSummary: {
		en: 'MOONDAY read what was noted today.',
		id: 'MOONDAY membaca catatan hari ini.'
	},
	neutralEvents: { en: 'Conversations and check-ins.', id: 'Percakapan dan catatan suasana hati.' },
	neutralFocus: {
		en: 'Nothing in particular. The next day may simply begin.',
		id: 'Tidak ada yang khusus. Hari berikutnya boleh dimulai begitu saja.'
	},
	/** In place of advice, when something that day may have been about danger. */
	dangerFocus: {
		en: 'Something about that day sounded very heavy. The next step can be a person: somebody you trust, or a helpline (findahelpline.com). In danger, local emergency services come first.',
		id: 'Ada yang terdengar sangat berat pada hari itu. Langkah berikutnya bisa bicara dengan seseorang: orang yang kamu percaya, atau layanan bantuan (findahelpline.com). Kalau ada bahaya, hubungi layanan darurat setempat dulu.'
	},
	/** The same for a week, whatever its numbers say. */
	weeklyDanger: {
		en: 'Something you noted this week sounded very heavy, whatever the numbers say.',
		id: 'Ada catatanmu minggu ini yang terdengar sangat berat, apa pun angkanya.'
	},
	weeklyDangerFocus: {
		en: 'The next step can be a person: somebody you trust, or a helpline (findahelpline.com). In danger, local emergency services come first.',
		id: 'Langkah berikutnya bisa bicara dengan seseorang: orang yang kamu percaya, atau layanan bantuan (findahelpline.com). Kalau ada bahaya, hubungi layanan darurat setempat dulu.'
	},
	weeklyNotEnough: {
		en: 'There are not enough check-ins yet for a weekly mood pattern.',
		id: 'Belum cukup catatan untuk melihat pola suasana hati minggu ini.'
	},
	weeklyAverage: {
		en: (average: string, count: number) =>
			`Your logged mood averaged ${average}, on a scale from −5 to 5, across ${count} check-in${count === 1 ? '' : 's'} this week.`,
		id: (average, count) =>
			`Rata-rata suasana hati yang kamu catat minggu ini ${average}, pada skala −5 sampai 5, dari ${count} catatan.`
	},
	weeklyGoal: {
		en: (title: string) => `You kept ${title} in view.`,
		id: (title) => `Kamu tetap mengingat ${title}.`
	},
	weeklyNoHelper: {
		en: 'No clear helper is recorded yet.',
		id: 'Belum tercatat apa yang jelas membantu.'
	},
	weeklyNoStress: { en: 'No stress pattern is recorded yet.', id: 'Belum tercatat pola stres.' },
	weeklyStress: {
		en: (average: string) =>
			`Your logged stress averaged ${average} out of 5. Treat this as a signal to check in, not a diagnosis.`,
		id: (average) =>
			`Rata-rata stres yang kamu catat ${average} dari 5. Anggap ini tanda untuk menengok dirimu, bukan diagnosis.`
	},
	weeklyLittleStress: {
		en: (average: string) =>
			`The stress you logged averaged ${average} out of 5, so nothing stands out.`,
		id: (average) =>
			`Rata-rata stres yang kamu catat ${average} dari 5, jadi tidak ada yang menonjol.`
	},
	weeklyFocus: {
		en: 'Choose one small, realistic thing that would make the next few days easier.',
		id: 'Pilih satu hal kecil yang realistis, yang membuat beberapa hari ke depan lebih mudah.'
	},
	/** The title of a conversation until there is something to name it after. */
	newConversation: { en: 'New reflection', id: 'Renungan baru' },
	branchOf: { en: (title: string) => `Branch: ${title}`, id: (title) => `Cabang: ${title}` },
	greeting: {
		en: (name: string) =>
			`Hello! I'm here as ${name}. How are you feeling today? Let's navigate your thoughts together.`,
		id: (name) =>
			`Halo! Aku di sini sebagai ${name}. Bagaimana perasaanmu hari ini? Mari kita telusuri pikiranmu bersama.`
	},
	/** For a character somebody made: its name is their text, and MOONDAY does not say who it claims to be. */
	plainGreeting: {
		en: "Hello! I'm here. How are you feeling today?",
		id: 'Halo! Aku di sini. Bagaimana perasaanmu hari ini?'
	}
});
