import { messages } from '../define';

export const sharing = messages({
	pasteIntro: {
		en: 'Paste a post, caption, comment, or URL. It stays in this conversation and is not saved as a memory automatically.',
		id: 'Tempel unggahan, keterangan, komentar, atau tautan. Isinya tetap di percakapan ini dan tidak otomatis menjadi ingatan.'
	},
	pastePlaceholder: { en: 'Paste text or a link here…', id: 'Tempel teks atau tautan di sini…' },
	whatYouSaw: { en: 'What you saw', id: 'Yang kamu lihat' },
	replaceLink: { en: 'Replace link', id: 'Ganti tautan' },
	addLink: { en: 'Add a link', id: 'Tambahkan tautan' },
	addScreenshot: { en: 'Add a screenshot', id: 'Tambahkan tangkapan layar' },
	screenshotLimits: {
		en: 'Up to 2 screenshots',
		id: 'Paling banyak 2 tangkapan layar'
	},
	linkToPreview: { en: 'Link to preview', id: 'Tautan untuk dipratinjau' },
	reading: { en: 'Reading the picture…', id: 'Membaca gambar…' },
	fetching: { en: 'Fetching…', id: 'Mengambil…' },
	addPreview: { en: 'Add preview', id: 'Tambahkan pratinjau' },
	fetchNote: {
		en: 'MOONDAY’s server opens this link. Only public http(s) links are allowed.',
		id: 'Server MOONDAY akan membuka tautan ini. Hanya tautan http(s) publik yang diizinkan.'
	},
	removeNamed: { en: (name: string) => `Remove ${name}`, id: (name) => `Hapus ${name}` },
	screenshotNamed: {
		en: (name: string) => `Screenshot: ${name}`,
		id: (name) => `Tangkapan layar: ${name}`
	},
	clearShared: { en: 'Clear shared context', id: 'Hapus konteks yang dibagikan' },
	sending: { en: 'Sending…', id: 'Mengirim…' },
	stillAnswering: { en: 'Still answering…', id: 'Masih menjawab…' },
	tooManyImages: {
		en: (count: number) => `Only ${count} pictures go with one message. The others were left out.`,
		id: (count) =>
			`Hanya ${count} gambar yang bisa ikut dalam satu pesan. Yang lain tidak disertakan.`
	},
	askMoonday: { en: 'Ask MOONDAY', id: 'Tanya MOONDAY' },
	addVisual: { en: 'Add visual or link context', id: 'Tambahkan gambar atau tautan' },
	addVisualNote: {
		en: 'Images, videos, and previews are sent only for your next response. They are not saved by MOONDAY, remembered, or included in future chat context.',
		id: 'Gambar, video, dan pratinjau hanya dikirim untuk jawaban berikutnya. MOONDAY tidak menyimpannya, tidak mengingatnya, dan tidak menyertakannya lagi nanti.'
	},
	addImageOrVideo: { en: 'Add image or video', id: 'Tambahkan gambar atau video' },
	mediaLimits: {
		en: 'Up to 2 pictures, or 1 video of 6 MB',
		id: 'Paling banyak 2 gambar, atau 1 video 6 MB'
	},
	selectedNamed: {
		en: (name: string) => `Selected context: ${name}`,
		id: (name) => `Konteks terpilih: ${name}`
	},
	linkPreview: { en: 'Link preview', id: 'Pratinjau tautan' },
	linkWaits: {
		en: 'The link is not part of it yet. Fetch its preview, or clear the field.',
		id: 'Tautannya belum ikut. Ambil pratinjaunya, atau kosongkan kolomnya.'
	},
	fetchPreview: { en: 'Fetch preview', id: 'Ambil pratinjau' },
	removePreview: { en: 'Remove link preview', id: 'Hapus pratinjau tautan' },
	useForNext: { en: 'Add to my message', id: 'Tambahkan ke pesanku' },
	wrongFile: {
		en: 'Choose a PNG, JPEG, WebP, GIF, MP4, WebM, or MOV file.',
		id: 'Pilih berkas PNG, JPEG, WebP, GIF, MP4, WebM, atau MOV.'
	},
	wrongImage: {
		en: 'Choose a PNG, JPEG, WebP, or GIF image.',
		id: 'Pilih gambar PNG, JPEG, WebP, atau GIF.'
	},
	imageTooLarge: {
		en: 'This picture is too large. A GIF may have 3 MB.',
		id: 'Gambar ini terlalu besar. GIF paling besar 3 MB.'
	},
	videoTooLarge: {
		en: 'Videos must be 6 MB or smaller.',
		id: 'Video tidak boleh lebih dari 6 MB.'
	},
	linkUnreachable: {
		en: 'MOONDAY could not reach the server to fetch that link.',
		id: 'MOONDAY tidak bisa menghubungi server untuk membuka tautan itu.'
	}
});
