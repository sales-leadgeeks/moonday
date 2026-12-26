import { messages } from '../define';

/** Asked before the page goes for good while words are still only in this browser. */
export const leaving = messages({
	unsavedElsewhere: {
		en: 'Something you have begun, here or on another page, is not saved yet and would be gone.',
		id: 'Yang sudah kamu mulai, di sini atau di halaman lain, belum tersimpan dan akan hilang.'
	},
	signOutTitle: {
		en: 'Sign out and lose what is not sent?',
		id: 'Keluar dan kehilangan yang belum terkirim?'
	},
	signOutNote: {
		en: 'Words you have written are only in this browser: a message, a note or an entry that has not reached MOONDAY. Signing out removes them.',
		id: 'Ada tulisanmu yang hanya tersimpan di browser ini: pesan, catatan, atau entri yang belum sampai ke MOONDAY. Kalau kamu keluar, semuanya dihapus.'
	}
});
