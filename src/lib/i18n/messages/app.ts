import { messages } from '../define';

export const app = messages({
	notFoundEyebrow: { en: 'Nothing here', id: 'Tidak ada apa-apa di sini' },
	notFoundTitle: { en: 'That page has drifted off', id: 'Halaman itu sudah hanyut' },
	notFoundText: {
		en: 'The link may be old, or this corner of MOONDAY may have moved.',
		id: 'Tautannya mungkin sudah lama, atau sudut MOONDAY ini sudah pindah.'
	},
	stalledEyebrow: { en: 'Something stalled', id: 'Ada yang macet' },
	stalledTitle: { en: 'MOONDAY could not load this', id: 'MOONDAY tidak bisa memuat ini' },
	stalledText: {
		en: 'Something on my side did not respond. This is usually temporary, and trying again often works.',
		id: 'Ada sesuatu di sisiku yang tidak menjawab. Biasanya hanya sementara, dan mencoba lagi sering berhasil.'
	},
	unexpectedEyebrow: { en: 'Unexpected turn', id: 'Belokan tak terduga' },
	unexpectedTitle: { en: 'This did not go as planned', id: 'Ini tidak berjalan sesuai rencana' },
	unexpectedText: {
		en: 'Something went wrong on the way to this page.',
		id: 'Ada yang salah dalam perjalanan ke halaman ini.'
	},
	tryingAgain: { en: 'Trying again…', id: 'Mencoba lagi…' },
	backHome: { en: 'Back to Home', id: 'Kembali ke Beranda' },
	navHome: { en: 'Home', id: 'Beranda' },
	navChat: { en: 'Reflections', id: 'Renungan' },
	navJournal: { en: 'Journal', id: 'Jurnal' },
	navMemories: { en: 'Memories', id: 'Ingatan' },
	navSettings: { en: 'Settings', id: 'Pengaturan' },
	loadingPage: { en: 'Loading page', id: 'Memuat halaman' },
	privateByDesign: { en: 'Private by design', id: 'Privat sejak awal' },
	signedInAs: {
		en: (name: string) => `Signed in as ${name}.`,
		id: (name) => `Masuk sebagai ${name}.`
	},
	yourOrbit: { en: 'Your orbit, your pace.', id: 'Orbitmu, langkahmu.' },
	signOut: { en: 'Sign out', id: 'Keluar' },
	dismissNotification: { en: 'Dismiss notification', id: 'Tutup pemberitahuan' },
	title: { en: 'MOONDAY - AI Emotional Companion', id: 'MOONDAY - Pendamping Emosional AI' },
	skipToContent: { en: 'Skip to the content', id: 'Langsung ke isi' },
	skipToMessage: { en: 'Skip to the message field', id: 'Langsung ke kolom pesan' },
	mainNavigation: { en: 'Main', id: 'Utama' },
	serverLost: {
		en: 'MOONDAY cannot be reached right now. Leave this page open until it is back.',
		id: 'MOONDAY sedang tidak bisa dihubungi. Biarkan halaman ini terbuka sampai tersambung lagi.'
	},
	serverLostWriting: {
		en: 'MOONDAY cannot be reached right now. Go on writing; it stays in this browser.',
		id: 'MOONDAY sedang tidak bisa dihubungi. Teruslah menulis; tulisanmu tetap di browser ini.'
	},
	lookAgain: { en: 'Look again', id: 'Periksa lagi' },
	openSearch: { en: 'Search', id: 'Cari' },
	search: { en: 'Search and commands', id: 'Cari dan perintah' }
});
