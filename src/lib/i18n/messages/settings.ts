import { messages } from '../define';

export const settings = messages({
	passwordChanged: {
		en: 'Password changed. Every other browser is signed out.',
		id: 'Kata sandi diganti. Semua browser lain sudah dikeluarkan.'
	},
	passwordNotChanged: { en: 'Your password was not changed.', id: 'Kata sandimu tidak berubah.' },
	yourAccount: { en: 'Your account', id: 'Akunmu' },
	signedInAs: { en: 'Signed in as', id: 'Masuk sebagai' },
	currentPassword: { en: 'Current password', id: 'Kata sandi saat ini' },
	newPassword: { en: 'New password', id: 'Kata sandi baru' },
	changing: { en: 'Changing…', id: 'Mengganti…' },
	changePassword: { en: 'Change password', id: 'Ganti kata sandi' },
	aiTitle: { en: 'AI service', id: 'Layanan AI' },
	aiIntro: {
		en: 'Choose who writes MOONDAY’s replies. What is sent to them is listed under Privacy.',
		id: 'Pilih siapa yang menulis jawaban MOONDAY. Apa saja yang dikirim kepada mereka tercantum di halaman Privasi.'
	},
	appearance: { en: 'Appearance', id: 'Tampilan' },
	theme: { en: 'Theme', id: 'Tema' },
	themeDark: { en: 'Dark', id: 'Gelap' },
	themeLight: { en: 'Light', id: 'Terang' },
	themeSystem: { en: 'System', id: 'Sistem' },
	companionTitle: { en: 'Companion character', id: 'Karakter pendamping' },
	companionIntro: {
		en: 'Choose who keeps you company. Each character has a tone, a sense of humor and a way of guiding.',
		id: 'Pilih siapa yang menemanimu. Setiap karakter punya nada, humor, dan cara membimbing sendiri.'
	},
	continuityTitle: { en: 'Daily continuity', id: 'Kesinambungan harian' },
	continuityIntro: {
		en: 'Show one optional, on-device daily prompt based on your approved goals, latest check-in, or unfinished conversation thread. Reminders only appear while MOONDAY is open in a tab or installed window; nothing runs in the background.',
		id: 'Tampilkan satu ajakan harian, kalau kamu mau, dari tujuan yang sudah kamu setujui, catatan suasana hati terakhir, atau percakapan yang belum selesai. Pengingat hanya muncul selama MOONDAY terbuka di tab atau jendela terpasang; tidak ada yang berjalan di latar belakang.'
	},
	dailyCheckIns: { en: 'Daily check-ins', id: 'Ajakan harian' },
	dailyCheckInsNote: {
		en: 'You can always dismiss or start fresh.',
		id: 'Kamu selalu bisa menutupnya atau mulai dari awal.'
	},
	toggleDailyCheckIns: { en: 'Toggle daily check-ins', id: 'Nyalakan atau matikan ajakan harian' },
	reminders: { en: 'Check-in reminders', id: 'Pengingat harian' },
	remindersBlocked: {
		en: 'Notifications are blocked in this browser.',
		id: 'Notifikasi diblokir di browser ini.'
	},
	remindersNote: {
		en: 'A gentle notification at your preferred time.',
		id: 'Notifikasi lembut pada waktu pilihanmu.'
	},
	toggleReminders: {
		en: 'Toggle check-in reminders',
		id: 'Nyalakan atau matikan pengingat harian'
	},
	frequency: { en: 'Frequency', id: 'Seberapa sering' },
	everyDay: { en: 'Every day', id: 'Setiap hari' },
	weekdaysOnly: { en: 'Weekdays only', id: 'Hari kerja saja' },
	preferredTime: { en: 'Preferred time', id: 'Waktu pilihan' },
	morning: { en: 'Morning', id: 'Pagi' },
	afternoon: { en: 'Afternoon', id: 'Siang' },
	evening: { en: 'Evening', id: 'Malam' },
	dataTitle: { en: 'Your data', id: 'Datamu' },
	openPrivacy: { en: 'Open privacy and your data', id: 'Buka privasi dan datamu' },
	openPrivacyNote: {
		en: 'See what MOONDAY keeps and who else sees it. Export, back up, restore or delete it there.',
		id: 'Lihat apa yang disimpan MOONDAY dan siapa lagi yang melihatnya. Ekspor, cadangkan, pulihkan, atau hapus di sana.'
	},
	showTour: { en: 'Show the welcome tour again', id: 'Tampilkan lagi tur perkenalan' },
	showTourNote: {
		en: 'A short look at what MOONDAY is, how memory suggestions work, and a few optional settings.',
		id: 'Sekilas tentang MOONDAY, cara kerja saran ingatan, dan beberapa pengaturan pilihan.'
	},
	memoryTitle: { en: 'Memory', id: 'Ingatan' },
	suggestMemories: { en: 'Suggest memories for approval', id: 'Sarankan ingatan untuk disetujui' },
	suggestMemoriesNote: {
		en: 'During chats MOONDAY may suggest things worth remembering. Nothing is saved until you approve it.',
		id: 'Selama mengobrol, MOONDAY bisa menyarankan hal yang layak diingat. Tidak ada yang tersimpan sebelum kamu menyetujuinya.'
	},
	accountsNotLoaded: { en: 'The accounts could not be loaded.', id: 'Akun tidak bisa dimuat.' },
	accountReady: {
		en: (name: string) => `${name} can sign in now. Give them the password in person.`,
		id: (name) => `${name} sekarang bisa masuk. Berikan kata sandinya secara langsung.`
	},
	accountNotCreated: { en: 'The account was not created.', id: 'Akun tidak dibuat.' },
	otherPasswordNotChanged: { en: 'The password was not changed.', id: 'Kata sandi tidak berubah.' },
	accountNotRemoved: { en: 'The account was not removed.', id: 'Akun tidak dihapus.' },
	peopleTitle: { en: 'People', id: 'Orang' },
	peopleIntro: {
		en: 'Everyone has their own MOONDAY, and nothing here shows you what anyone writes. A password you give out only opens the page where they choose their own.',
		id: 'Setiap orang punya MOONDAY sendiri, dan di sini kamu tidak bisa melihat apa yang ditulis siapa pun. Kata sandi yang kamu berikan hanya membuka halaman tempat mereka memilih kata sandi sendiri.'
	},
	youTheOwner: { en: 'you, the owner', id: 'kamu, pemiliknya' },
	newPasswordFor: {
		en: (name: string) => `New password for ${name}`,
		id: (name) => `Kata sandi baru untuk ${name}`
	},
	removeSomeone: { en: (name: string) => `Remove ${name}`, id: (name) => `Hapus ${name}` },
	newPasswordHint: {
		en: 'They are signed out everywhere and choose their own the next time they sign in.',
		id: 'Mereka dikeluarkan di mana pun dan memilih kata sandi sendiri saat masuk berikutnya.'
	},
	setPassword: { en: 'Set password', id: 'Tetapkan kata sandi' },
	addSomeone: { en: 'Add someone', id: 'Tambahkan orang' },
	firstPassword: { en: 'First password', id: 'Kata sandi pertama' },
	firstPasswordHint: {
		en: 'They choose their own when they first sign in.',
		id: 'Mereka memilih kata sandi sendiri saat pertama kali masuk.'
	},
	addAccount: { en: 'Add account', id: 'Tambahkan akun' },
	removeTitle: { en: (name: string) => `Remove ${name}?`, id: (name) => `Hapus ${name}?` },
	removeDescription: {
		en: 'Their account goes, and with it every conversation, memory, check-in and reflection they have here. It cannot be undone. They can download a backup first.',
		id: 'Akun mereka hilang, beserta semua percakapan, ingatan, catatan suasana hati, dan renungan mereka di sini. Ini tidak bisa dibatalkan. Mereka bisa mengunduh cadangan dulu.'
	},
	removeConfirm: { en: 'Remove account and data', id: 'Hapus akun dan datanya' },
	styleCalm: { en: 'Calm Operator', id: 'Tenang dan terarah' },
	styleCalmNote: {
		en: 'Grounded, concise, steady under pressure.',
		id: 'Membumi, ringkas, tetap tenang di bawah tekanan.'
	},
	styleFriendly: { en: 'Friendly Copilot', id: 'Rekan yang ramah' },
	styleFriendlyNote: {
		en: 'Warm, practical, and collaborative.',
		id: 'Hangat, praktis, dan mau bekerja sama.'
	},
	styleWitty: { en: 'Dryly Witty Observer', id: 'Pengamat yang jenaka' },
	styleWittyNote: {
		en: 'Sharp observations with kind, restrained humor.',
		id: 'Pengamatan tajam dengan humor yang baik hati dan tidak berlebihan.'
	},
	previewWarm: {
		en: 'That sounds like a lot to carry.',
		id: 'Kedengarannya berat sekali untuk dipikul.'
	},
	previewClear: { en: 'Let’s look at this clearly.', id: 'Mari kita lihat ini dengan jernih.' },
	previewSoft: {
		en: 'You do not have to solve every part of it at once.',
		id: 'Kamu tidak perlu menyelesaikan semuanya sekaligus.'
	},
	previewFirm: {
		en: 'Pick one next step and do it for ten minutes.',
		id: 'Pilih satu langkah berikutnya dan kerjakan sepuluh menit.'
	},
	previewSmaller: {
		en: 'We can make the next step smaller.',
		id: 'Kita bisa membuat langkah berikutnya lebih kecil.'
	},
	previewAsk: {
		en: ' What feels most important right now?',
		id: ' Apa yang terasa paling penting sekarang?'
	},
	previewDetail: {
		en: ' There may be a useful detail worth noticing.',
		id: ' Mungkin ada detail kecil yang layak diperhatikan.'
	},
	profileTitle: { en: 'Your profile', id: 'Profilmu' },
	profileIntro: {
		en: 'Tell MOONDAY a little about yourself and how you like to be spoken to.',
		id: 'Ceritakan sedikit tentang dirimu dan bagaimana kamu ingin diajak bicara.'
	},
	profileNotSaved: {
		en: 'Your profile could not be saved. What you typed is still here; please try again.',
		id: 'Profilmu tidak bisa disimpan. Yang kamu ketik masih ada di sini; silakan coba lagi.'
	},
	profileSaved: { en: 'Your profile is saved.', id: 'Profil tersimpan.' },
	yourName: { en: 'Your name', id: 'Namamu' },
	namePlaceholder: {
		en: 'What should MOONDAY call you?',
		id: 'MOONDAY sebaiknya memanggilmu apa?'
	},
	occupation: { en: 'Occupation', id: 'Pekerjaan' },
	occupationPlaceholder: { en: 'Nurse, student, parent…', id: 'Perawat, pelajar, orang tua…' },
	bio: { en: 'About you', id: 'Tentang kamu' },
	bioPlaceholder: {
		en: 'Anything that helps MOONDAY understand you.',
		id: 'Apa pun yang membantu MOONDAY memahamimu.'
	},
	communicationStyle: { en: 'Communication Style', id: 'Gaya bicara' },
	tone: { en: 'Tone', id: 'Nada' },
	formality: { en: 'Formality', id: 'Keformalan' },
	sarcasmLevel: { en: 'Sarcasm Level', id: 'Tingkat sarkasme' },
	levelNone: { en: 'None', id: 'Tidak ada' },
	levelBrutal: { en: 'Brutal', id: 'Pedas sekali' },
	livePreview: { en: 'Live reply preview', id: 'Contoh jawaban' },
	saveProfile: { en: 'Save profile', id: 'Simpan profil' },
	safetyTitle: { en: 'Safety', id: 'Keselamatan' },
	emergencyNumber: { en: 'Local emergency number', id: 'Nomor darurat setempat' },
	emergencyNumberNote: {
		en: 'Shown on the support card if MOONDAY notices you might be in danger. Leave it empty to show the numbers MOONDAY knows for your country.',
		id: 'Ditampilkan di kartu bantuan kalau MOONDAY merasa kamu mungkin dalam bahaya. Kosongkan untuk menampilkan nomor yang MOONDAY tahu untuk negaramu.'
	},
	emergencyNumberUnset: {
		en: 'Until you set a number, MOONDAY goes by the time zone of this device. Where it knows no numbers, it points to a directory of helplines.',
		id: 'Selama nomornya kosong, MOONDAY memakai zona waktu perangkat ini. Kalau tidak tahu nomornya, MOONDAY menunjukkan daftar layanan bantuan.'
	},
	findHelpline: {
		en: 'Find a helpline in your country (findahelpline.com)',
		id: 'Cari layanan bantuan di negaramu (findahelpline.com)'
	},
	voiceTitle: { en: 'Voice', id: 'Suara' },
	voiceIntro: {
		en: 'Dictation and reading aloud. Dictation sends a short recording, which you start yourself, to Groq Whisper to turn it into text; MOONDAY does not store the audio.',
		id: 'Atur dikte dan pembacaan jawaban. Dikte mengirim rekaman pendek yang kamu mulai sendiri ke Groq Whisper untuk dijadikan teks; MOONDAY tidak menyimpan rekamannya.'
	},
	voiceUnsupported: {
		en: 'Your browser does not support speech. Try MOONDAY in Chrome, Safari, or Microsoft Edge.',
		id: 'Browsermu tidak mendukung suara. Coba buka MOONDAY di Chrome, Safari, atau Microsoft Edge.'
	},
	dictation: { en: 'Dictation', id: 'Dikte' },
	dictationNote: {
		en: 'Show the microphone in the message field',
		id: 'Tampilkan mikrofon di kolom pesan'
	},
	toggleDictation: { en: 'Toggle voice dictation', id: 'Nyalakan atau matikan dikte' },
	readAloud: { en: 'Reading aloud', id: 'Bacakan jawaban' },
	readAloudNote: {
		en: 'Kokoro on this machine for English, otherwise your browser’s voice',
		id: 'Kokoro di mesin ini untuk bahasa Inggris, selain itu suara browser'
	},
	toggleReadAloud: { en: 'Toggle reading aloud', id: 'Nyalakan atau matikan pembacaan jawaban' },
	browserVoice: { en: 'Browser voice', id: 'Suara browser' },
	matchingVoice: {
		en: 'Use a voice matching the conversation language',
		id: 'Pakai suara yang sesuai dengan bahasa percakapan'
	},
	pace: {
		en: (rate: string) => `Speaking pace: ${rate}×`,
		id: (rate) => `Kecepatan bicara: ${rate}×`
	},
	strengthDeepseek: { en: 'Fast and reflective', id: 'Cepat dan reflektif' },
	strengthClaude: { en: 'Deep reasoning', id: 'Berpikir mendalam' },
	strengthGroq: { en: 'Answers quickest', id: 'Menjawab paling cepat' },
	strengthKiwi: { en: 'Text, photos and videos', id: 'Teks, foto, dan video' },
	strengthOllama: { en: 'On your own machine', id: 'Di mesinmu sendiri' },
	whoAnswers: { en: 'Who answers', id: 'Siapa yang menjawab' },
	localModelBefore: {
		en: 'MOONDAY stays on this machine and your own network. Your model is',
		id: 'MOONDAY tetap di mesin ini dan jaringanmu sendiri. Modelmu adalah'
	},
	localModelAfter: {
		en: ', and nothing is sent to an online service.',
		id: ', dan tidak ada yang dikirim ke layanan online.'
	},
	noServiceBefore: {
		en: 'No AI service is set up yet, so MOONDAY cannot answer. Add a key, or a local model, to the',
		id: 'Belum ada layanan AI yang disiapkan, jadi MOONDAY tidak bisa menjawab. Tambahkan kunci, atau model lokal, ke berkas'
	},
	noServiceAfter: { en: 'file and start it again.', id: 'lalu nyalakan lagi.' },
	eyebrow: { en: 'Make it yours', id: 'Jadikan milikmu' },
	heading: { en: 'Tune your MOONDAY', id: 'Atur MOONDAY-mu' },
	intro: {
		en: 'Adjust the personality, voice, intelligence, and privacy boundaries behind your companion.',
		id: 'Atur kepribadian, suara, kecerdasan, dan batas privasi pendampingmu.'
	},
	/** In both languages, for whoever landed in the wrong one. */
	language: {
		en: 'Language of this app · Bahasa aplikasi',
		id: 'Bahasa aplikasi · Language of this app'
	},
	languageNote: {
		en: 'For this browser. The language MOONDAY answers in is set in the conversation.',
		id: 'Untuk browser ini. Bahasa jawaban MOONDAY diatur di dalam percakapan.'
	},
	answersFromNowOn: {
		en: (service: string) => `${service} answers from now on.`,
		id: (service) => `Mulai sekarang ${service} yang menjawab.`
	},
	newPasswordReady: {
		en: (name: string) => `${name} can sign in with the new password and then chooses their own.`,
		id: (name) => `${name} bisa masuk dengan kata sandi baru, lalu memilih kata sandinya sendiri.`
	},
	wasRemoved: {
		en: (name: string) => `${name} was removed.`,
		id: (name) => `${name} sudah dihapus.`
	},
	levelMild: { en: 'Mild', id: 'Sedikit' },
	levelSpicy: { en: 'Spicy', id: 'Pedas' },
	warmth: { en: 'Warmth', id: 'Kehangatan' },
	directness: { en: 'Directness', id: 'Kelugasan' },
	humor: { en: 'Humor', id: 'Humor' },
	responseLength: { en: 'Response length', id: 'Panjang jawaban' },
	questions: { en: 'Questions', id: 'Pertanyaan' },
	curiosity: { en: 'Curiosity', id: 'Rasa ingin tahu' },
	signOutEverywhere: { en: 'Sign out in every browser', id: 'Keluar dari semua browser' },
	localModelGone: {
		en: 'You chose your local model, and it is not set up here any more. MOONDAY does not answer until you choose somebody.',
		id: 'Kamu memilih model lokalmu, dan model itu sudah tidak disiapkan di sini. MOONDAY tidak menjawab sampai kamu memilih yang lain.'
	},
	readsTheConversation: {
		en: 'Whoever you choose also reads the recent part of a conversation, no matter who answered before.',
		id: 'Siapa pun yang kamu pilih juga membaca bagian terbaru percakapan, siapa pun yang menjawab sebelumnya.'
	},
	onlineVoice: { en: 'online', id: 'online' },
	usernameHint: {
		en: '2 to 32 characters: letters, digits, dots, dashes and underscores, starting with a letter or digit.',
		id: '2 sampai 32 karakter: huruf, angka, titik, tanda hubung, dan garis bawah, diawali huruf atau angka.'
	}
});
