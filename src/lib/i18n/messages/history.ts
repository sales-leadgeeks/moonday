import { messages } from '../define';

export const history = messages({
	recentMoments: { en: 'Recent moments', id: 'Momen terakhir' },
	leftOpen: { en: 'The thoughts we left open', id: 'Pikiran yang masih terbuka' },
	startNew: { en: 'Start a new conversation', id: 'Mulai percakapan baru' },
	titleField: { en: 'Conversation title', id: 'Judul percakapan' },
	rename: { en: 'Rename conversation', id: 'Ganti judul percakapan' },
	renameNamed: { en: (title: string) => `Rename ${title}`, id: (title) => `Ganti judul ${title}` },
	deleteOne: { en: 'Delete conversation', id: 'Hapus percakapan' },
	deleteNamed: { en: (title: string) => `Delete ${title}`, id: (title) => `Hapus ${title}` },
	none: { en: 'No conversations yet', id: 'Belum ada percakapan' },
	noneNote: {
		en: 'When you start talking with MOONDAY, your conversations will gather here.',
		id: 'Begitu kamu mulai berbicara dengan MOONDAY, percakapanmu berkumpul di sini.'
	},
	noneMemory: {
		en: 'Each conversation keeps its own thread. MOONDAY only suggests memories — you decide what it keeps.',
		id: 'Setiap percakapan punya alurnya sendiri. MOONDAY hanya menyarankan ingatan; kamu yang memutuskan apa yang disimpan.'
	},
	startOne: { en: 'Start a conversation', id: 'Mulai percakapan' },
	openToRead: { en: 'Open it to read on.', id: 'Buka untuk membaca lagi.' },
	quietSpace: { en: 'A quiet space to begin.', id: 'Ruang tenang untuk memulai.' },
	deleteTitle: { en: (title: string) => `Delete “${title}”?`, id: (title) => `Hapus “${title}”?` },
	moreEntries: { en: 'Show more', id: 'Tampilkan lagi' }
});
