import { messages } from '../define';

export const memories = messages({
	editNamed: {
		en: (title: string) => `Edit memory: ${title}`,
		id: (title) => `Ubah ingatan: ${title}`
	},
	edit: { en: 'Edit memory', id: 'Ubah ingatan' },
	forgetNamed: {
		en: (title: string) => `Forget this memory: ${title}`,
		id: (title) => `Lupakan ingatan ini: ${title}`
	},
	forget: { en: 'Forget this memory', id: 'Lupakan ingatan ini' },
	openAgain: { en: 'Open again', id: 'Buka lagi' },
	markDone: { en: 'Mark as done', id: 'Tandai selesai' },
	importance: {
		en: (value: number) => `Importance ${value}/10`,
		id: (value) => `Penting ${value}/10`
	},
	confidence: {
		en: (percent: number) => `${percent}% confidence`,
		id: (percent) => `Yakin ${percent}%`
	},
	doneOn: { en: (day: string) => `Done ${day}`, id: (day) => `Selesai ${day}` },
	savedOn: { en: (day: string) => `Saved ${day}`, id: (day) => `Disimpan ${day}` },
	saysNow: {
		en: 'Changed on another device meanwhile. It says now:',
		id: 'Sementara itu diubah di perangkat lain. Isinya sekarang:'
	},
	notEmpty: { en: 'Title and content cannot be empty.', id: 'Judul dan isi tidak boleh kosong.' },
	titleField: { en: 'Title', id: 'Judul' },
	content: { en: 'Content', id: 'Isi' },
	category: { en: 'Category', id: 'Kategori' },
	importanceField: {
		en: (value: number) => `Importance (${value})`,
		id: (value) => `Seberapa penting (${value})`
	},
	twoSimilar: { en: 'Two memories say nearly the same', id: 'Dua ingatan hampir sama isinya' },
	someSimilar: {
		en: 'Some memories say nearly the same',
		id: 'Beberapa ingatan hampir sama isinya'
	},
	keepBetter: {
		en: 'Keep the one that fits better, or both.',
		id: 'Simpan yang lebih cocok, atau keduanya.'
	},
	keepOnlyNamed: {
		en: (title: string, content: string) => `Keep only this: “${title}”, ${content}`,
		id: (title, content) => `Simpan ini saja: “${title}”, ${content}`
	},
	keepOnly: { en: 'Keep only this', id: 'Simpan ini saja' },
	moreSimilar: {
		en: (count: number) => `${count} more after these.`,
		id: (count) => `${count} lagi setelah ini.`
	},
	noLongerSaved: {
		en: 'That memory is no longer saved.',
		id: 'Ingatan itu sudah tidak tersimpan.'
	},
	notCleared: {
		en: 'Unable to clear saved memories. Please try again.',
		id: 'Ingatan tidak bisa dihapus. Silakan coba lagi.'
	},
	eyebrow: { en: 'Your constellation', id: 'Rasi bintangmu' },
	heading: { en: 'Things worth remembering', id: 'Hal-hal yang layak diingat' },
	intro: {
		en: 'The useful details you chose to keep: editable, private, and never set in stone.',
		id: 'Hal-hal berguna yang kamu pilih untuk disimpan: bisa diubah, privat, dan tidak pernah final.'
	},
	searchPlaceholder: {
		en: 'Search memories by keyword...',
		id: 'Cari ingatan dengan kata kunci...'
	},
	search: { en: 'Search memories', id: 'Cari ingatan' },
	filter: { en: 'Filter by category', id: 'Saring menurut kategori' },
	allCategories: { en: 'All categories', id: 'Semua kategori' },
	stillOpen: { en: 'Still open: goals and threads', id: 'Masih terbuka: tujuan dan urusan' },
	forgotten: { en: 'Memory forgotten.', id: 'Ingatan dilupakan.' },
	whatToRemember: { en: 'What should MOONDAY remember?', id: 'Apa yang sebaiknya MOONDAY ingat?' },
	addYourself: { en: 'Add something yourself', id: 'Tambahkan sendiri' },
	nothingWaiting: { en: 'Nothing is waiting.', id: 'Tidak ada yang menunggu.' },
	nothingWaitingNote: {
		en: 'A goal, or something you want to be asked about, can go here. MOONDAY may bring one up on a new day.',
		id: 'Tujuan, atau hal yang ingin kamu ditanyai, bisa ditaruh di sini. MOONDAY bisa mengangkatnya di hari yang baru.'
	},
	noMatch: { en: 'No memories matched your search.', id: 'Tidak ada ingatan yang cocok.' },
	noMatchNote: { en: 'Try a different word or category.', id: 'Coba kata atau kategori lain.' },
	none: { en: 'Nothing saved yet.', id: 'Belum ada yang tersimpan.' },
	noneNote: {
		en: 'While you chat, MOONDAY may suggest a memory. Each one waits for your approval, and anything saved can be edited or forgotten here.',
		id: 'Selama mengobrol, MOONDAY bisa menyarankan ingatan. Setiap saran menunggu persetujuanmu, dan yang tersimpan bisa diubah atau dilupakan di sini.'
	},
	goToChat: { en: 'Go to chat', id: 'Ke obrolan' },
	dangerZone: { en: 'Danger zone', id: 'Zona berbahaya' },
	forgetEverything: {
		en: 'Forget everything MOONDAY has saved. Your conversations stay as they are.',
		id: 'Lupakan semua yang disimpan MOONDAY. Percakapanmu tetap seperti adanya.'
	},
	clearAll: { en: 'Clear all memories', id: 'Hapus semua ingatan' },
	forgetTitle: { en: 'Forget this memory?', id: 'Lupakan ingatan ini?' },
	forgetDescription: {
		en: (title: string) =>
			`MOONDAY will forget "${title}" and stop using this context in future conversations.`,
		id: (title) =>
			`MOONDAY akan melupakan "${title}" dan tidak memakainya lagi di percakapan berikutnya.`
	},
	forgetDescriptionShort: {
		en: 'MOONDAY will stop using this context in future conversations.',
		id: 'MOONDAY tidak akan memakainya lagi di percakapan berikutnya.'
	},
	forgetConfirm: { en: 'Forget', id: 'Lupakan' },
	clearTitle: { en: 'Forget every saved memory?', id: 'Lupakan semua ingatan yang tersimpan?' },
	clearDescription: {
		en: 'This cannot be undone. Your conversations will not be deleted.',
		id: 'Ini tidak bisa dibatalkan. Percakapanmu tidak dihapus.'
	},
	clearConfirm: { en: 'Clear all', id: 'Hapus semua' },
	markDoneNamed: {
		en: (title: string) => `Mark as done: ${title}`,
		id: (title) => `Tandai selesai: ${title}`
	},
	openAgainNamed: {
		en: (title: string) => `Open again: ${title}`,
		id: (title) => `Buka lagi: ${title}`
	},
	rememberThis: { en: 'Remember this', id: 'Ingat ini' },
	showAll: { en: 'Show all', id: 'Tampilkan semua' },
	showLess: { en: 'Show less', id: 'Ringkas' },
	showAllNamed: {
		en: (title: string) => `Show all of “${title}”`,
		id: (title) => `Tampilkan semua “${title}”`
	},
	showLessNamed: {
		en: (title: string) => `Show less of “${title}”`,
		id: (title) => `Ringkas “${title}”`
	},
	showMore: {
		en: (left: number) => `Show more (${left} left)`,
		id: (left) => `Tampilkan lagi (${left} lagi)`
	},
	keepBoth: { en: 'Keep both', id: 'Simpan keduanya' }
});
