import { messages } from '../define';

/** What a conversation has to say on whichever page somebody is. */
export const notices = messages({
	lessOften: {
		en: 'Thanks. That memory will come up less often.',
		id: 'Terima kasih. Ingatan itu akan lebih jarang muncul.'
	},
	conversationWasGone: {
		en: 'That conversation was deleted somewhere else. Your message begins a new one.',
		id: 'Percakapan itu sudah dihapus di tempat lain. Pesanmu memulai percakapan baru.'
	},
	hadArrived: {
		en: 'It had arrived after all, so it is part of the conversation. You can still change it, or delete the conversation.',
		id: 'Ternyata pesan itu sudah sampai, jadi sudah menjadi bagian percakapan. Kamu masih bisa mengubahnya, atau menghapus percakapannya.'
	},
	mayHaveArrived: {
		en: 'Taken off here. If it had arrived, it will be back once MOONDAY can be reached.',
		id: 'Sudah dihapus di sini. Kalau ternyata sudah sampai, pesannya akan muncul lagi begitu MOONDAY bisa dihubungi.'
	},
	said: {
		en: (name: string, text: string) => `${name} said: ${text}`,
		id: (name, text) => `${name} berkata: ${text}`
	},
	remembered: { en: 'MOONDAY will remember that.', id: 'MOONDAY akan mengingatnya.' },
	savedToMemories: { en: 'Saved to your memories.', id: 'Tersimpan di ingatanmu.' }
});
