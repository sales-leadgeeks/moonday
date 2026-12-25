import { messages } from '../define';

export const common = messages({
	cancel: { en: 'Cancel', id: 'Batal' },
	save: { en: 'Save', id: 'Simpan' },
	hide: { en: 'Hide', id: 'Sembunyikan' },
	retry: { en: 'Retry', id: 'Coba lagi' },
	discard: { en: 'Discard', id: 'Buang' },
	change: { en: 'Change', id: 'Ubah' },
	clear: { en: 'Clear', id: 'Hapus' },
	english: { en: 'English', id: 'English' },
	indonesian: { en: 'Bahasa Indonesia', id: 'Bahasa Indonesia' },
	manage: { en: 'Manage', id: 'Kelola' },
	continue: { en: 'Continue', id: 'Lanjutkan' },
	update: { en: 'Update', id: 'Perbarui' },
	notNow: { en: 'Not now', id: 'Nanti saja' },
	gotIt: { en: 'Got it', id: 'Mengerti' },
	useAtLeast: {
		en: (count: number) => `Use at least ${count} characters.`,
		id: (count) => `Gunakan sedikitnya ${count} karakter.`
	},
	stillSignedIn: { en: 'You are still signed in.', id: 'Kamu masih masuk.' },
	passwordHint: {
		en: (count: number) => `At least ${count} characters. A few unrelated words work well.`,
		id: (count) => `Sedikitnya ${count} karakter. Beberapa kata yang tidak berhubungan sudah bagus.`
	},
	remove: { en: 'Remove', id: 'Hapus' },
	name: { en: 'Name', id: 'Nama' },
	selected: { en: 'Selected', id: 'Terpilih' },
	saving: { en: 'Saving…', id: 'Menyimpan…' },
	show: { en: 'Show', id: 'Tampilkan' },
	edit: { en: 'Edit', id: 'Ubah' },
	delete: { en: 'Delete', id: 'Hapus' },
	companion: { en: 'Companion', id: 'Pendamping' },
	looking: { en: 'Looking…', id: 'Mencari…' },
	tryAgain: { en: 'Try again', id: 'Coba lagi' },
	confirm: { en: 'Confirm', id: 'Konfirmasi' },
	close: { en: 'Close', id: 'Tutup' },
	undo: { en: 'Undo', id: 'Urungkan' },
	unsavedTitle: { en: 'Leave without saving?', id: 'Pergi tanpa menyimpan?' },
	unsavedNote: {
		en: 'What you have written here is not saved yet and would be gone.',
		id: 'Yang kamu tulis di sini belum tersimpan dan akan hilang.'
	},
	leaveAnyway: { en: 'Leave', id: 'Pergi' },
	stayHere: { en: 'Stay here', id: 'Tetap di sini' },
	saveChanges: { en: 'Save changes', id: 'Simpan perubahan' },
	language: {
		en: 'Language of this app · Bahasa aplikasi',
		id: 'Bahasa aplikasi · Language of this app'
	},
	you: { en: 'You', id: 'Kamu' },
	conversation: { en: 'Conversation', id: 'Percakapan' },
	appearance: { en: 'Appearance', id: 'Tampilan' },
	writeInJournal: { en: 'Write', id: 'Menulis' }
});
