import { messages } from '../define';

export const patterns = messages({
	title: { en: 'What might go together', id: 'Yang mungkin berkaitan' },
	intro: {
		en: 'From your check-ins and the tone of what you wrote in the last three months. Worked out here, without an AI service. It can be wrong, and you know better.',
		id: 'Dari catatan suasana hatimu dan nada tulisanmu selama tiga bulan terakhir. Dihitung di sini, tanpa layanan AI. Ini bisa salah, dan kamu lebih tahu.'
	},
	dismissed: {
		en: 'Okay, that is not you. It will not come back.',
		id: 'Baik, itu bukan kamu. Ini tidak akan muncul lagi.'
	},
	whichDays: { en: 'Which days?', id: 'Hari yang mana?' },
	evidence: {
		en: (days: string, average: number, otherwise: number) =>
			`${days}. Average mood ${average} on those days, ${otherwise} otherwise, from −5 to 5.`,
		id: (days, average, otherwise) =>
			`${days}. Rata-rata suasana hati ${average} pada hari-hari itu, ${otherwise} di hari lain, dari −5 sampai 5.`
	},
	yourWords: { en: 'Put it the way it is for you.', id: 'Tuliskan sesuai yang kamu rasakan.' },
	keepNamed: {
		en: (claim: string) => `Keep in my words: ${claim}`,
		id: (claim) => `Simpan dengan kata-kataku: ${claim}`
	},
	keep: { en: 'Keep in my words', id: 'Simpan dengan kata-kataku' },
	notMeNamed: {
		en: (claim: string) => `That is not me: ${claim}`,
		id: (claim) => `Itu bukan aku: ${claim}`
	},
	notMe: { en: 'That is not me', id: 'Itu bukan aku' },
	notEnough: {
		en: (days: number) =>
			`There is not enough to go on yet. It takes about ${days} days with a check-in or a conversation, whenever they come.`,
		id: (days) =>
			`Belum cukup bahan. Perlu sekitar ${days} hari dengan catatan atau percakapan, kapan pun itu.`
	},
	nothingClear: {
		en: 'Nothing stands out clearly right now.',
		id: 'Saat ini tidak ada yang tampak jelas.'
	},
	rememberThis: { en: 'Remember this', id: 'Ingat ini' }
});
