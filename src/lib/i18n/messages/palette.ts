import { messages } from '../define';

export const palette = messages({
	title: { en: 'Search and commands', id: 'Cari dan perintah' },
	open: { en: 'Search', id: 'Cari' },
	placeholder: {
		en: 'Go somewhere, or find your words…',
		id: 'Pergi ke mana saja, atau cari kata-katamu…'
	},
	actions: { en: 'Do or open', id: 'Lakukan atau buka' },
	results: { en: 'In what you wrote and kept', id: 'Di yang kamu tulis dan simpan' },
	conversation: { en: 'Conversation', id: 'Percakapan' },
	memory: { en: 'Memory', id: 'Ingatan' },
	entry: { en: 'Journal', id: 'Jurnal' },
	checkIn: { en: 'Check-in', id: 'Catatan suasana hati' },
	searching: { en: 'Looking…', id: 'Mencari…' },
	found: {
		en: (count: number) =>
			count === 0 ? 'Nothing found.' : count === 1 ? '1 place found.' : `${count} places found.`,
		id: (count) => (count === 0 ? 'Tidak ada yang ditemukan.' : `${count} tempat ditemukan.`)
	},
	onlyCommands: {
		en: (count: number) =>
			`${count === 1 ? '1 command' : `${count} commands`}, and nothing in what you wrote.`,
		id: (count) => `${count} perintah, dan tidak ada di tulisanmu.`
	},
	nothing: {
		en: 'Nothing with these words. Try fewer, or only the beginning of one.',
		id: 'Tidak ada dengan kata-kata ini. Coba lebih sedikit, atau hanya awal katanya.'
	},
	further: { en: 'Look further back', id: 'Cari lebih jauh ke belakang' },
	unreachable: {
		en: 'MOONDAY could not be reached, so nothing was searched.',
		id: 'MOONDAY tidak bisa dihubungi, jadi tidak ada yang dicari.'
	},
	hint: { en: 'What you look for is not stored.', id: 'Yang kamu cari tidak disimpan.' },
	toLight: { en: 'Switch to the light theme', id: 'Ganti ke tema terang' },
	toDark: { en: 'Switch to the dark theme', id: 'Ganti ke tema gelap' },
	supportWords: {
		en: 'help emergency crisis danger helpline',
		id: 'bantuan darurat krisis bahaya tolong'
	}
});
