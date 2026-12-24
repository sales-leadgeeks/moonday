import { messages } from '../define';

export const continuity = messages({
	stressed: {
		en: 'Your last check-in carried a fair amount of stress. We can keep today small: what would make the next hour feel a little lighter?',
		id: 'Catatan terakhirmu cukup penuh tekanan. Hari ini boleh kecil saja: apa yang bisa membuat satu jam ke depan terasa sedikit lebih ringan?'
	},
	stressedPrompt: {
		en: 'Let’s keep today small. Help me find what would make the next hour lighter.',
		id: 'Hari ini kecil saja. Bantu aku menemukan apa yang bisa membuat satu jam ke depan lebih ringan.'
	},
	thread: {
		en: (title: string) => `This was still open: “${title}.” How did it go, or how is it going?`,
		id: (title) =>
			`Ini masih terbuka: “${title}.” Bagaimana jadinya, atau bagaimana jalannya sekarang?`
	},
	threadPrompt: {
		en: (title: string) => `Let’s talk about “${title}.”`,
		id: (title) => `Mari kita bicarakan “${title}.”`
	},
	goal: {
		en: (title: string) =>
			`You wanted to work on “${title}.” Would you like to choose one small next step for it today?`,
		id: (title) =>
			`Kamu ingin mengerjakan “${title}.” Mau memilih satu langkah kecil untuk itu hari ini?`
	},
	goalPrompt: {
		en: (title: string) => `Help me choose one small next step for “${title}.”`,
		id: (title) => `Bantu aku memilih satu langkah kecil untuk “${title}.”`
	},
	conversation: {
		en: (title: string) => `Last time we talked about “${title}.” Would you like to go on with it?`,
		id: (title) => `Terakhir kali kita membicarakan “${title}.” Mau dilanjutkan?`
	},
	conversationPrompt: {
		en: (title: string) => `Let’s go on with “${title}.”`,
		id: (title) => `Mari kita lanjutkan “${title}.”`
	},
	plain: {
		en: 'A new day, a small check-in. How are you arriving today?',
		id: 'Hari baru, catatan kecil. Bagaimana kamu memulai hari ini?'
	},
	plainPrompt: {
		en: 'Help me check in with myself today.',
		id: 'Bantu aku menengok keadaanku hari ini.'
	}
});
