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
	playbackBlocked: {
		en: 'Your browser blocked audio playback. Allow sound for this site, then try again.',
		id: 'Browsermu memblokir pemutaran suara. Izinkan suara untuk situs ini, lalu coba lagi.'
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
	cannotGenerate: {
		en: 'Local MOONDAY voice could not generate audio.',
		id: 'Suara lokal MOONDAY tidak bisa dibuat.'
	},
	noVoiceAtAll: {
		en: 'Local MOONDAY voice is unavailable and this browser has no speech fallback.',
		id: 'Suara lokal MOONDAY tidak tersedia dan browser ini tidak punya suara sendiri.'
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
	}
});
