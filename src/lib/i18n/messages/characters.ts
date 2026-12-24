import { messages } from '../define';

export const characters = messages({
	notDeleted: { en: 'The character could not be deleted.', id: 'Karakter itu tidak bisa dihapus.' },
	warmth: { en: 'Emotional Warmth', id: 'Kehangatan' },
	humor: { en: 'Humor Level', id: 'Humor' },
	sarcasm: { en: 'Sarcasm Level', id: 'Sarkasme' },
	candor: { en: 'Moral Directness', id: 'Keterusterangan' },
	yours: { en: 'yours', id: 'milikmu' },
	levelOf: { en: (level: number) => `${level} of 5`, id: (level) => `${level} dari 5` },
	editNamed: { en: (name: string) => `Edit ${name}`, id: (name) => `Ubah ${name}` },
	makeOwnFromNamed: {
		en: (name: string) => `Make your own from ${name}`,
		id: (name) => `Buat versimu sendiri dari ${name}`
	},
	makeOwnFrom: { en: 'Make your own from this', id: 'Buat versimu sendiri dari ini' },
	deleteNamed: { en: (name: string) => `Delete ${name}`, id: (name) => `Hapus ${name}` },
	create: { en: 'Create a character', id: 'Buat karakter' },
	deleteTitle: { en: (name: string) => `Delete ${name}?`, id: (name) => `Hapus ${name}?` },
	deleteDescription: {
		en: 'Conversations with them stay and go on with Friendly MOONDAY.',
		id: 'Percakapan dengannya tetap ada dan dilanjutkan oleh MOONDAY yang ramah.'
	},
	sampleMessage: {
		en: 'I had a long day and nothing worked.',
		id: 'Hariku panjang sekali dan tidak ada yang berjalan baik.'
	},
	formality: { en: 'Formality', id: 'Keformalan' },
	guidance: { en: 'Guidance', id: 'Bimbingan' },
	needsName: { en: 'Give your character a name.', id: 'Beri karaktermu nama.' },
	notSaved: {
		en: 'It could not be saved. Your changes are still here.',
		id: 'Tidak bisa disimpan. Perubahanmu masih ada di sini.'
	},
	unnamed: { en: 'Unnamed', id: 'Tanpa nama' },
	noAnswer: {
		en: 'No answer came. Please try again.',
		id: 'Tidak ada jawaban. Silakan coba lagi.'
	},
	inASentence: { en: 'In a sentence', id: 'Dalam satu kalimat' },
	movesLike: { en: 'Moves like', id: 'Bergerak seperti' },
	howItSounds: { en: 'How it sounds', id: 'Cara bicaranya' },
	anythingElse: { en: 'Anything else about its manner', id: 'Hal lain tentang pembawaannya' },
	guidePlaceholder: {
		en: 'For example: speaks like an old sailor, uses short sentences, never asks two questions at once.',
		id: 'Misalnya: bicara seperti pelaut tua, kalimatnya pendek, tidak pernah mengajukan dua pertanyaan sekaligus.'
	},
	onlyManner: {
		en: 'This changes how MOONDAY sounds, and nothing else. It does not become a therapist, a real person or somebody you know, and your safety always comes before the character.',
		id: 'Ini mengubah cara MOONDAY berbicara, dan tidak lebih dari itu. Ia tidak menjadi terapis, orang sungguhan, atau orang yang kamu kenal, dan keselamatanmu selalu didahulukan.'
	},
	hearIt: { en: 'Hear how it answers', id: 'Dengar cara ia menjawab' },
	samplePrivacy: {
		en: 'Your message. It goes to your AI service, and nothing of this is kept.',
		id: 'Pesanmu. Ini dikirim ke layanan AI-mu, dan tidak ada yang disimpan.'
	},
	listening: { en: 'Listening…', id: 'Menyimak…' },
	tryIt: { en: 'Try it', id: 'Coba' },
	saveChanges: { en: 'Save changes', id: 'Simpan perubahan' },
	saveAndChoose: { en: 'Save and choose', id: 'Simpan dan pilih' },
	myVersion: { en: (name: string) => `My ${name}`, id: (name) => `${name} versiku` },
	pageTitle: {
		en: (isNew: boolean) => `${isNew ? 'New character' : 'Edit character'} · MOONDAY`,
		id: (isNew) => `${isNew ? 'Karakter baru' : 'Ubah karakter'} · MOONDAY`
	},
	newHeading: { en: 'A character of your own', id: 'Karaktermu sendiri' },
	editHeading: { en: 'Change your character', id: 'Ubah karaktermu' },
	onlyYou: {
		en: 'Only you can see and talk to it. MOONDAY stays MOONDAY underneath.',
		id: 'Hanya kamu yang bisa melihat dan berbicara dengannya. Di baliknya, MOONDAY tetap MOONDAY.'
	},
	gone: { en: 'This character does not exist any more.', id: 'Karakter ini sudah tidak ada.' },
	backToSettings: { en: 'Back to settings', id: 'Kembali ke pengaturan' },
	thisOne: { en: 'this character', id: 'karakter ini' },
	nowCompanion: {
		en: (name: string) => `${name} is now your companion.`,
		id: (name) => `${name} sekarang menemanimu.`
	},
	isGone: { en: (name: string) => `${name} is gone.`, id: (name) => `${name} sudah tidak ada.` },
	isUpdated: {
		en: (name: string) => `${name} is updated.`,
		id: (name) => `${name} sudah diperbarui.`
	},
	warmthLow: { en: 'matter-of-fact', id: 'lugas' },
	warmthHigh: { en: 'very warm', id: 'sangat hangat' },
	humorLow: { en: 'serious', id: 'serius' },
	humorHigh: { en: 'playful', id: 'jenaka' },
	sarcasmLow: { en: 'none', id: 'tidak ada' },
	sarcasmHigh: { en: 'plenty', id: 'banyak' },
	candorLow: { en: 'tactful', id: 'hati-hati' },
	candorHigh: { en: 'blunt', id: 'blak-blakan' },
	formalityLow: { en: 'casual', id: 'santai' },
	formalityHigh: { en: 'formal', id: 'formal' },
	guidanceLow: { en: 'just listens', id: 'hanya mendengarkan' },
	guidanceHigh: { en: 'gives direction', id: 'memberi arah' }
});
