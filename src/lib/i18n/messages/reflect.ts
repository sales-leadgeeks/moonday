import { messages } from '../define';

export const reflect = messages({
	title: { en: 'Reflect with a few questions', id: 'Merenung dengan beberapa pertanyaan' },
	intro: {
		en: 'A few minutes each. Leave whenever you like, and keep only what you want to keep.',
		id: 'Masing-masing beberapa menit. Berhentilah kapan pun kamu mau, dan simpan hanya yang ingin kamu simpan.'
	},
	saved: { en: 'Saved to your journal.', id: 'Tersimpan di jurnalmu.' },
	closingInDanger: {
		en: 'Thank you for writing it down. Please do not stay alone with it: somebody you trust, or one of the numbers here, can be with you now.',
		id: 'Terima kasih sudah menuliskannya. Tolong jangan menanggungnya sendirian: orang yang kamu percaya, atau salah satu nomor di sini, bisa menemanimu sekarang.'
	},
	notSaved: {
		en: 'It could not be saved yet. Your answers are still here, and the journal keeps them in this browser under “Not finished yet”.',
		id: 'Belum bisa disimpan. Jawabanmu masih ada di sini, dan jurnal menyimpannya di browser ini di bagian “Belum selesai”.'
	},
	talkAbout: {
		en: (text: string) => `I would like to talk about this.\n\n${text}`,
		id: (text) => `Aku ingin membicarakan ini.\n\n${text}`
	},
	whatYouFound: { en: 'That is what you found.', id: 'Itulah yang kamu temukan.' },
	youLooked: {
		en: 'You looked in. That is enough.',
		id: 'Kamu sudah menengok ke dalam. Itu cukup.'
	},
	changeAnswer: {
		en: (question: string) => `Change your answer to: ${question}`,
		id: (question) => `Ubah jawabanmu untuk: ${question}`
	},
	question: {
		en: (number: number, total: number) => `Question ${number} of ${total}`,
		id: (number, total) => `Pertanyaan ${number} dari ${total}`
	},
	saveToJournal: { en: 'Save to my journal', id: 'Simpan ke jurnalku' },
	talkWithMoonday: { en: 'Talk about it with MOONDAY', id: 'Bicarakan dengan MOONDAY' },
	keepNothing: { en: 'Keep nothing', id: 'Jangan simpan apa pun' },
	lookBack: { en: 'Look back', id: 'Lihat kembali' },
	leave: { en: 'Leave', id: 'Keluar' },
	nothingKept: {
		en: 'Nothing is kept unless you save it. No AI service has seen this.',
		id: 'Tidak ada yang disimpan kecuali kamu menyimpannya. Tidak ada layanan AI yang melihat ini.'
	},
	skipAnytime: {
		en: 'You can skip a question or leave at any time. Nothing is kept unless you save it at the end.',
		id: 'Kamu bisa melewati pertanyaan atau keluar kapan saja. Tidak ada yang disimpan kecuali kamu menyimpannya di akhir.'
	},
	doesNotExist: { en: 'This reflection does not exist.', id: 'Renungan ini tidak ada.' }
});
