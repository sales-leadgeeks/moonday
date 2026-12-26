import { messages } from '../define';

export const errors = messages({
	messageNotSent: {
		en: 'Unable to send message. Please try again.',
		id: 'Pesan tidak bisa dikirim. Silakan coba lagi.'
	},
	editKept: {
		en: 'MOONDAY could not reach the server. Your change is still here, so you can save it again.',
		id: 'MOONDAY tidak bisa menghubungi server. Perubahanmu masih di sini, jadi kamu bisa menyimpannya lagi.'
	},
	messageKept: {
		en: 'MOONDAY could not reach the server. Your message is kept here, so you can send it again.',
		id: 'MOONDAY tidak bisa menghubungi server. Pesanmu disimpan di sini, jadi kamu bisa mengirimnya lagi.'
	},
	memoriesNotShown: {
		en: 'Could not reach the server, so your memories are not shown.',
		id: 'Server tidak bisa dihubungi, jadi ingatanmu tidak ditampilkan.'
	},
	memoryNotSaved: { en: 'Memory not saved.', id: 'Ingatan tidak tersimpan.' },
	memoryNotUpdated: { en: 'Memory not updated.', id: 'Ingatan tidak diperbarui.' },
	notChanged: { en: 'Not changed.', id: 'Tidak berubah.' },
	memoryNotDeleted: { en: 'Memory not deleted.', id: 'Ingatan tidak dihapus.' },
	memoriesNotCleared: { en: 'Memories not cleared.', id: 'Ingatan tidak dihapus semua.' },
	conversationsNotLoadedShort: {
		en: 'Your conversations could not be loaded. They are not gone.',
		id: 'Percakapanmu tidak bisa dimuat. Percakapannya tidak hilang.'
	},
	replyCutOff: {
		en: 'The reply broke off. MOONDAY has your message and can answer it again.',
		id: 'Jawabannya terputus. MOONDAY sudah menerima pesanmu dan bisa menjawabnya lagi.'
	},
	signInToSave: {
		en: 'You are not signed in any more. Sign in again in another tab, then save here.',
		id: 'Kamu sudah keluar. Masuk lagi di tab lain, lalu simpan di sini.'
	},
	noServer: {
		en: 'MOONDAY could not reach the server.',
		id: 'MOONDAY tidak bisa menghubungi server.'
	},
	charactersNotLoaded: {
		en: 'Your characters could not be loaded.',
		id: 'Karaktermu tidak bisa dimuat.'
	},
	checkInsNotLoaded: {
		en: 'Unable to load check-ins.',
		id: 'Catatan suasana hati tidak bisa dimuat.'
	},
	checkInNotSaved: {
		en: (reason: string) => `Check-in not saved. ${reason}`,
		id: (reason) => `Catatan tidak tersimpan. ${reason}`
	},
	conversationsNotLoaded: {
		en: 'Unable to load saved conversations.',
		id: 'Percakapan yang tersimpan tidak bisa dimuat.'
	},
	conversationsNotShown: {
		en: 'MOONDAY could not reach the server, so your saved conversations are not shown yet.',
		id: 'MOONDAY tidak bisa menghubungi server, jadi percakapanmu belum ditampilkan.'
	},
	laterNotLoaded: {
		en: 'Unable to load later messages.',
		id: 'Pesan sesudahnya tidak bisa dimuat.'
	},
	conversationGone: {
		en: 'That conversation is not there any more.',
		id: 'Percakapan itu sudah tidak ada.'
	},
	conversationNotShown: {
		en: 'This conversation could not be loaded.',
		id: 'Percakapan ini tidak bisa dimuat.'
	},
	earlierNotLoaded: {
		en: 'Unable to load earlier messages.',
		id: 'Pesan sebelumnya tidak bisa dimuat.'
	},
	conversationNotCreated: {
		en: 'Unable to create a new conversation.',
		id: 'Percakapan baru tidak bisa dibuat.'
	},
	branchNotCreated: {
		en: 'Unable to create a conversation branch.',
		id: 'Cabang percakapan tidak bisa dibuat.'
	},
	summaryNotCreated: {
		en: 'Unable to create a conversation summary.',
		id: 'Rangkuman percakapan tidak bisa dibuat.'
	},
	conversationNotDeleted: {
		en: 'Unable to delete this conversation.',
		id: 'Percakapan ini tidak bisa dihapus.'
	},
	conversationNotRenamed: {
		en: 'Unable to rename this conversation.',
		id: 'Judul percakapan ini tidak bisa diganti.'
	},
	controlsNotUpdated: {
		en: 'Unable to update memory controls.',
		id: 'Pengaturan ingatan tidak bisa diperbarui.'
	},
	feedbackNotSaved: { en: 'Unable to save feedback.', id: 'Penilaian tidak bisa disimpan.' },
	feedbackNotCleared: { en: 'Unable to clear feedback.', id: 'Penilaian tidak bisa dihapus.' },
	replyIncomplete: {
		en: 'MOONDAY could not complete this reply.',
		id: 'MOONDAY tidak bisa menyelesaikan jawaban ini.'
	},
	requestFailed: {
		en: (status: number) => `MOONDAY could not complete this request (HTTP ${status}).`,
		id: (status) => `MOONDAY tidak bisa menyelesaikan permintaan ini (HTTP ${status}).`
	}
});
