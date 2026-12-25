import { messages } from '../define';

export const voice = messages({
	cannotRecord: {
		en: 'This browser cannot record microphone audio. Type your message instead.',
		id: 'Browser ini tidak bisa merekam dari mikrofon. Ketik saja pesanmu.'
	},
	noSpeech: {
		en: 'No speech was detected. Try a little closer to the microphone.',
		id: 'Tidak ada suara yang terdengar. Coba sedikit lebih dekat ke mikrofon.'
	},
	transcribeUnreachable: {
		en: 'MOONDAY could not reach the server to transcribe that. Please try again.',
		id: 'MOONDAY tidak bisa menghubungi server untuk mengubahnya menjadi teks. Silakan coba lagi.'
	},
	microphoneDenied: {
		en: 'Microphone access was denied. Allow microphone access in your browser settings, then try again.',
		id: 'Akses mikrofon ditolak. Izinkan mikrofon di pengaturan browsermu, lalu coba lagi.'
	},
	microphoneBusy: {
		en: 'Unable to start microphone recording. Check that another app is not using the microphone.',
		id: 'Rekaman tidak bisa dimulai. Periksa apakah aplikasi lain sedang memakai mikrofon.'
	},
	noAudio: {
		en: 'Local MOONDAY voice returned no audio.',
		id: 'Suara lokal MOONDAY tidak menghasilkan apa-apa.'
	},
	cannotPlay: {
		en: 'MOONDAY could not play the locally generated audio. Check your system output device.',
		id: 'MOONDAY tidak bisa memutar suara yang dibuat di sini. Periksa perangkat suaramu.'
	},
	autoplayBlocked: {
		en: 'Your browser blocked automatic audio. Choose “Speak response” under this reply to play it.',
		id: 'Browsermu memblokir suara otomatis. Ketuk Bacakan jawaban di bawah jawaban ini untuk memutarnya.'
	},
	noVoiceAtAll: {
		en: 'MOONDAY’s own voice is not running, and this browser cannot read aloud.',
		id: 'Suara MOONDAY sendiri tidak berjalan, dan browser ini tidak bisa membacakan.'
	},
	noLocalVoice: {
		en: 'There is no voice for this language here that keeps the words on this device.',
		id: 'Di sini tidak ada suara untuk bahasa ini yang menjaga kata-katanya tetap di perangkat ini.'
	},
	cannotSpeak: {
		en: (reason: string) =>
			`MOONDAY could not play speech (${reason}). Check your system output device and browser voice support.`,
		id: (reason) =>
			`MOONDAY tidak bisa berbicara (${reason}). Periksa perangkat suaramu dan dukungan suara browsermu.`
	},
	noIndonesianVoice: {
		en: 'This device has no Indonesian voice. You can usually add one in the language settings of your system.',
		id: 'Perangkat ini tidak punya suara bahasa Indonesia. Biasanya kamu bisa menambahkannya di pengaturan bahasa sistemmu.'
	},
	noEnglishVoice: {
		en: 'MOONDAY’s own voice is not running, and this device has no English voice.',
		id: 'Suara MOONDAY sendiri tidak berjalan, dan perangkat ini tidak punya suara bahasa Inggris.'
	},
	moondayReads: {
		en: 'Reading aloud with MOONDAY’s own voice.',
		id: 'Membacakan dengan suara MOONDAY sendiri.'
	},
	browserReads: {
		en: 'Reading aloud with a voice of your browser.',
		id: 'Membacakan dengan suara browsermu.'
	},
	soonFull: {
		en: 'Listening… after five minutes MOONDAY stops and writes down what you said.',
		id: 'Mendengarkan… setelah lima menit MOONDAY berhenti dan menuliskan yang kamu katakan.'
	},
	recordedFor: { en: 'Recorded so far', id: 'Terekam sejauh ini' },
	sample: { en: 'Listen to a sample', id: 'Dengarkan contoh' },
	sampleText: {
		en: 'Hi, this is how I sound. You can stop me at any time.',
		id: 'Hai, beginilah suaraku. Kamu bisa menghentikanku kapan saja.'
	},
	readByMoonday: {
		en: 'That was MOONDAY’s own voice, made on the computer MOONDAY runs on.',
		id: 'Itu suara MOONDAY sendiri, dibuat di komputer tempat MOONDAY berjalan.'
	},
	readByBrowser: {
		en: (name: string) => `That was “${name}”, a voice of your browser.`,
		id: (name) => `Itu “${name}”, suara dari browsermu.`
	},
	stopSpeaking: { en: 'Stop speaking', id: 'Berhenti membacakan' }
});
