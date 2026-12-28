import { messages } from '../../i18n/define';

export const refusals = messages({
	wrongCredentials: {
		en: 'That name and password do not match.',
		id: 'Nama dan kata sandi itu tidak cocok.'
	},
	wrongCurrentPassword: {
		en: 'The current password is not right.',
		id: 'Kata sandi yang sekarang tidak benar.'
	},
	signInFirst: { en: 'Please sign in to continue.', id: 'Silakan masuk untuk melanjutkan.' },
	ownPasswordFirst: {
		en: 'Choose your own password first.',
		id: 'Buat kata sandimu sendiri dulu.'
	},
	accountsOff: {
		en: 'Accounts are only available when MOONDAY asks people to sign in.',
		id: 'Akun hanya tersedia kalau MOONDAY meminta orang untuk masuk.'
	},
	ownerOnly: {
		en: 'Only the owner of this MOONDAY can do that.',
		id: 'Hanya pemilik MOONDAY ini yang bisa melakukannya.'
	},
	tooManyAttempts: {
		en: (seconds: number) =>
			`Too many attempts. Please wait ${seconds < 90 ? `${seconds} seconds` : `${Math.ceil(seconds / 60)} minutes`} and try again.`,
		id: (seconds) =>
			`Terlalu banyak percobaan. Tunggu ${seconds < 90 ? `${seconds} detik` : `${Math.ceil(seconds / 60)} menit`}, lalu coba lagi.`
	},
	payloadTooLarge: { en: 'Payload is too large.', id: 'Isinya terlalu besar.' },
	bodyUnreadable: {
		en: 'The request body could not be read.',
		id: 'Isi permintaan tidak bisa dibaca.'
	},
	bodyEmpty: { en: 'The request body is empty.', id: 'Isi permintaan kosong.' },
	bodyNotJson: {
		en: 'The request body is not valid JSON.',
		id: 'Isi permintaan bukan JSON yang valid.'
	},
	tooMuchAtOnce: {
		en: 'That was a lot at once. Please wait a moment and try again.',
		id: 'Itu banyak sekali sekaligus. Tunggu sebentar, lalu coba lagi.'
	},
	somethingWrong: {
		en: 'Something went wrong. Please try again.',
		id: 'Ada yang salah. Silakan coba lagi.'
	},
	databaseUnreachable: {
		en: 'MOONDAY cannot reach its database right now. Nothing was lost; please try again in a moment.',
		id: 'MOONDAY tidak bisa menghubungi basis datanya sekarang. Tidak ada yang hilang; silakan coba lagi sebentar lagi.'
	},
	wrongKey: {
		en: 'Your saved data cannot be read with the current encryption key. Nothing was changed.',
		id: 'Data tersimpanmu tidak bisa dibaca dengan kunci enkripsi yang sekarang. Tidak ada yang diubah.'
	},
	messageEmpty: { en: 'Message cannot be empty', id: 'Pesan tidak boleh kosong' },
	messageTooLong: { en: 'Message is too long', id: 'Pesan terlalu panjang' },
	localNoVideo: {
		en: 'A model on your own machine cannot watch videos.',
		id: 'Model di mesinmu sendiri tidak bisa menonton video.'
	},
	mediaNeedsKiwi: {
		en: 'Photos and videos need a Kiwi LLM API key. Add KIWI_API_KEY to your environment.',
		id: 'Foto dan video membutuhkan kunci API Kiwi LLM. Tambahkan KIWI_API_KEY ke lingkunganmu.'
	},
	imageNeedsClaude: {
		en: 'Photos need an API key of Anthropic or Kiwi LLM. You can still describe the image in text.',
		id: 'Foto membutuhkan kunci API Anthropic atau Kiwi LLM. Kamu tetap bisa menggambarkannya dengan kata-kata.'
	},
	messageToEditGone: {
		en: 'Message to edit not found',
		id: 'Pesan yang ingin diubah tidak ditemukan'
	},
	conversationMovedOn: {
		en: 'This conversation went on somewhere else. Look at what is new, then try again.',
		id: 'Percakapan ini sudah berlanjut di tempat lain. Lihat dulu yang baru, lalu coba lagi.'
	},
	nothingToReroll: {
		en: 'No user message to reroll',
		id: 'Tidak ada pesanmu yang bisa dijawab ulang'
	},
	databaseFailed: {
		en: 'A database error occurred. Your history is safe, but we could not complete this action.',
		id: 'Terjadi kesalahan basis data. Riwayatmu aman, tetapi ini tidak bisa diselesaikan.'
	},
	conversationChanged: {
		en: 'This conversation was deleted or replaced while MOONDAY was answering, so the reply was not saved.',
		id: 'Percakapan ini dihapus atau diganti saat MOONDAY sedang menjawab, jadi jawabannya tidak disimpan.'
	},
	configurationInvalid: {
		en: (reason: string) => `Local AI configuration is invalid. ${reason}`,
		id: (reason) => `Konfigurasi AI setempat tidak valid. ${reason}`
	},
	notAuthorized: {
		en: 'This chat request is not authorized to use that capability.',
		id: 'Permintaan ini tidak diizinkan memakai kemampuan itu.'
	},
	providerAuth: {
		en: 'AI provider credentials are missing or invalid. Check the API keys in your .env file.',
		id: 'Kunci layanan AI tidak ada atau tidak valid. Periksa kunci API di berkas .env.'
	},
	providerBilling: {
		en: 'The AI provider rejected the request (balance or billing issue). Try another provider.',
		id: 'Layanan AI menolak permintaan ini (saldo atau tagihan). Coba layanan lain.'
	},
	modelNotFound: {
		en: 'The configured model or provider endpoint was not found. Check the model settings in your .env file.',
		id: 'Model atau alamat layanan yang diatur tidak ditemukan. Periksa pengaturan model di berkas .env.'
	},
	providerRateLimit: {
		en: 'AI provider rate limit reached. Please wait a moment before trying again.',
		id: 'Batas layanan AI tercapai. Tunggu sebentar sebelum mencoba lagi.'
	},
	providerTimeout: {
		en: 'The AI companion is taking too long to respond. Please try again.',
		id: 'Jawabannya terlalu lama. Silakan coba lagi.'
	},
	providerUnavailable: {
		en: 'The selected AI provider is temporarily unavailable. Check your connection, then retry or choose another provider.',
		id: 'Layanan AI yang dipilih sedang tidak tersedia. Periksa koneksimu, lalu coba lagi atau pilih layanan lain.'
	},
	providerRejected: {
		en: 'The AI service did not accept this request. Try another service or model.',
		id: 'Layanan AI tidak menerima permintaan ini. Coba layanan atau model lain.'
	},
	diskFull: {
		en: 'The disk of this computer is almost full, so nothing new is stored. Everything you wrote is still there. Free some space and try again.',
		id: 'Penyimpanan komputer ini hampir penuh, jadi tidak ada yang baru disimpan. Semua yang kamu tulis masih ada. Kosongkan sedikit ruang, lalu coba lagi.'
	},
	diskFullToDelete: {
		en: 'The disk of this computer is almost full, and deleting this much needs a little room first. Nothing was deleted. Free some space and try again.',
		id: 'Penyimpanan komputer ini hampir penuh, dan menghapus sebanyak ini perlu sedikit ruang dulu. Belum ada yang dihapus. Kosongkan sedikit ruang, lalu coba lagi.'
	},
	backupTooLargeToEncrypt: {
		en: 'Encrypted, this backup would be larger than MOONDAY could restore. Download it without a passphrase and keep it in a safe place, or copy the database itself (docs/backup.md).',
		id: 'Kalau dienkripsi, cadangan ini lebih besar daripada yang bisa dipulihkan MOONDAY. Unduh tanpa frasa sandi dan simpan di tempat yang aman, atau salin basis datanya (docs/backup.md).'
	},
	tooLargeForModel: {
		en: 'This is more than the model can take at once. Try again: less of what was said before goes along now. If that does not help, write less or start a new conversation.',
		id: 'Ini lebih banyak daripada yang bisa diterima model sekaligus. Coba lagi: sekarang lebih sedikit dari percakapan sebelumnya yang ikut dikirim. Kalau tetap tidak bisa, kurangi isinya atau mulai percakapan baru.'
	},
	modelUnavailable: {
		en: 'The configured model is unavailable. Check DEFAULT_AI_MODEL in your .env file.',
		id: 'Model yang diatur tidak tersedia. Periksa DEFAULT_AI_MODEL di berkas .env.'
	},
	embeddingFailed: {
		en: 'Failed to generate embedding for vector search. Please try again.',
		id: 'Pencarian berdasarkan makna gagal. Silakan coba lagi.'
	},
	unexpected: { en: 'An unexpected error occurred', id: 'Terjadi kesalahan yang tidak terduga' },
	invalidLink: {
		en: 'Enter a valid public http(s) URL.',
		id: 'Masukkan tautan http(s) publik yang valid.'
	},
	privateLink: {
		en: 'Private network URLs cannot be previewed.',
		id: 'Tautan ke jaringan pribadi tidak bisa dipratinjau.'
	},
	publicLinksOnly: {
		en: 'Only public http(s) URLs can be previewed.',
		id: 'Hanya tautan http(s) publik yang bisa dipratinjau.'
	},
	linkCannotOpen: {
		en: 'That link leads to an address MOONDAY cannot open.',
		id: 'Tautan itu mengarah ke alamat yang tidak bisa dibuka MOONDAY.'
	},
	linkNotPublic: {
		en: 'That link leads to a private network, so MOONDAY did not open it.',
		id: 'Tautan itu mengarah ke jaringan pribadi, jadi MOONDAY tidak membukanya.'
	},
	linkUnreachable: {
		en: 'MOONDAY could not reach that site.',
		id: 'MOONDAY tidak bisa menghubungi situs itu.'
	},
	linkTimeout: { en: 'That site took too long to answer.', id: 'Situs itu terlalu lama menjawab.' },
	linkRedirects: { en: 'That link keeps redirecting.', id: 'Tautan itu terus mengalihkan.' },
	linkTooLarge: {
		en: 'That page is too large to preview.',
		id: 'Halaman itu terlalu besar untuk dipratinjau.'
	},
	linkNoText: {
		en: 'That link is not a page MOONDAY can read as text.',
		id: 'Tautan itu bukan halaman yang bisa dibaca MOONDAY sebagai teks.'
	},
	linkRefused: {
		en: 'That site did not let MOONDAY read the page.',
		id: 'Situs itu tidak mengizinkan MOONDAY membaca halamannya.'
	},
	transcriptionFailed: {
		en: 'The recording could not be turned into text. Please try again.',
		id: 'Rekamannya tidak bisa dijadikan teks. Silakan coba lagi.'
	},
	dictationNotSetUp: {
		en: 'Dictation needs Groq, which is not set up here.',
		id: 'Dikte membutuhkan Groq, yang belum disiapkan di sini.'
	},
	dictationLeaves: {
		en: 'A model on your own machine answers here, and dictation would send the recording to Groq. Nothing was sent.',
		id: 'Di sini model di mesinmu sendiri yang menjawab, sedangkan dikte akan mengirim rekaman ke Groq. Tidak ada yang dikirim.'
	},
	recordFirst: { en: 'Record something first.', id: 'Rekam dulu suaramu.' },
	wrongRecording: {
		en: 'Use a WebM, OGG, or MP4 recording smaller than 12 MB.',
		id: 'Gunakan rekaman WebM, OGG, atau MP4 yang lebih kecil dari 12 MB.'
	},
	linksStayLocal: {
		en: 'MOONDAY is set to stay on this machine, so it does not open links.',
		id: 'MOONDAY diatur untuk tetap di mesin ini, jadi tidak membuka tautan.'
	},
	trendsNotLoaded: {
		en: 'Your mood trends could not be loaded.',
		id: 'Tren suasana hatimu tidak bisa dimuat.'
	},
	weekNotLoaded: {
		en: 'This week’s summary could not be loaded.',
		id: 'Ringkasan minggu ini tidak bisa dimuat.'
	},
	weeklyNotLoaded: {
		en: 'Your weekly reflection could not be loaded.',
		id: 'Renungan mingguanmu tidak bisa dimuat.'
	},
	weeklyNotCreated: {
		en: 'Your weekly reflection could not be created.',
		id: 'Renungan mingguanmu tidak bisa dibuat.'
	},
	correctionNeeded: { en: 'Write the correction first.', id: 'Tuliskan koreksinya.' },
	weeklyNotUpdated: {
		en: 'Your weekly reflection could not be updated.',
		id: 'Renungan mingguanmu tidak bisa diperbarui.'
	},
	titleTooLong: { en: 'The title is too long', id: 'Judulnya terlalu panjang' },
	entryTooLong: { en: 'The entry is too long', id: 'Entrinya terlalu panjang' },
	entriesNotLoaded: {
		en: 'Your journal entries could not be loaded.',
		id: 'Entri jurnalmu tidak bisa dimuat.'
	},
	writeFirst: { en: 'Write something first', id: 'Tulis sesuatu dulu' },
	entryChanged: {
		en: 'This entry was changed somewhere else in the meantime.',
		id: 'Entri ini sudah diubah di tempat lain.'
	},
	entryNotSaved: { en: 'The entry could not be saved.', id: 'Entrinya tidak bisa disimpan.' },
	entryNotDeleted: { en: 'The entry could not be deleted.', id: 'Entrinya tidak bisa dihapus.' },
	charactersNotLoaded: {
		en: 'Your characters could not be loaded.',
		id: 'Karaktermu tidak bisa dimuat.'
	},
	characterNotSaved: {
		en: 'The character could not be saved.',
		id: 'Karakternya tidak bisa disimpan.'
	},
	tooManyCharacters: {
		en: (count: number) => `There is room for ${count} characters. Delete one you no longer need.`,
		id: (count) => `Ada tempat untuk ${count} karakter. Hapus yang sudah tidak kamu perlukan.`
	},
	characterNotDeleted: {
		en: 'The character could not be deleted.',
		id: 'Karakternya tidak bisa dihapus.'
	},
	writeSomethingToAnswer: { en: 'Write something to answer', id: 'Tulis sesuatu untuk dijawab' },
	noAnswer: {
		en: 'No answer came. Please try again.',
		id: 'Tidak ada jawaban. Silakan coba lagi.'
	},
	todayNotLoaded: {
		en: 'Today’s prompt could not be loaded.',
		id: 'Ajakan hari ini tidak bisa dimuat.'
	},
	feedbackNotSaved: { en: 'The rating could not be saved.', id: 'Penilaian tidak bisa disimpan.' },
	feedbackNotCleared: {
		en: 'The rating could not be cleared.',
		id: 'Penilaian tidak bisa dihapus.'
	},
	titleEmpty: { en: 'Title cannot be empty', id: 'Judul tidak boleh kosong' },
	conversationTitleTooLong: { en: 'Title is too long', id: 'Judulnya terlalu panjang' },
	nothingToUpdate: {
		en: 'Provide at least one conversation update.',
		id: 'Sebutkan sedikitnya satu perubahan.'
	},
	conversationNotUpdated: {
		en: 'This conversation could not be updated.',
		id: 'Percakapan ini tidak bisa diperbarui.'
	},
	conversationNotDeleted: {
		en: 'This conversation could not be deleted.',
		id: 'Percakapan ini tidak bisa dihapus.'
	},
	recapFailed: { en: 'The recap could not be written.', id: 'Rangkumannya tidak bisa dibuat.' },
	moodEmpty: { en: 'Choose a mood first', id: 'Pilih suasana hati dulu' },
	noteTooLong: {
		en: 'A note can have 1,000 characters at most.',
		id: 'Catatan paling panjang 1.000 karakter.'
	},
	checkInsNotLoaded: {
		en: 'Your check-ins could not be loaded.',
		id: 'Catatan suasana hatimu tidak bisa dimuat.'
	},
	checkInNotSaved: {
		en: 'The check-in could not be saved.',
		id: 'Catatannya tidak bisa disimpan.'
	},
	checkInNotDeleted: {
		en: 'The check-in could not be deleted.',
		id: 'Catatannya tidak bisa dihapus.'
	},
	exportFailed: { en: 'The export could not be created.', id: 'Ekspornya tidak bisa dibuat.' },
	nothingToExport: { en: 'There is no data to export yet.', id: 'Belum ada data untuk diekspor.' },
	crossSite: {
		en: 'Cross-site requests are not allowed.',
		id: 'Permintaan dari situs lain tidak diizinkan.'
	},
	passphraseTooShort: {
		en: (count: number) => `Use a passphrase of at least ${count} characters.`,
		id: (count) => `Gunakan frasa sandi sedikitnya ${count} karakter.`
	},
	passwordNotChanged: { en: 'Your password was not changed.', id: 'Kata sandimu tidak berubah.' },
	speechTimeout: {
		en: 'Local MOONDAY voice is still generating audio. Try a shorter reply or increase KOKORO_TTS_TIMEOUT_MS.',
		id: 'Suara lokal MOONDAY masih membuat audio. Coba jawaban yang lebih pendek atau naikkan KOKORO_TTS_TIMEOUT_MS.'
	},
	speechUnavailable: {
		en: 'Local MOONDAY voice is unavailable.',
		id: 'Suara lokal MOONDAY tidak tersedia.'
	},
	speechFailed: {
		en: 'Local MOONDAY voice could not generate audio.',
		id: 'Suara lokal MOONDAY tidak bisa membuat audio.'
	},
	preferencesNotLoaded: {
		en: 'Your preferences could not be loaded.',
		id: 'Pengaturanmu tidak bisa dimuat.'
	},
	preferencesNotSaved: {
		en: 'Your preferences could not be saved.',
		id: 'Pengaturanmu tidak bisa disimpan.'
	},
	signInFailed: {
		en: 'Signing in did not work. Please try again.',
		id: 'Gagal masuk. Silakan coba lagi.'
	},
	signInNotNeeded: {
		en: 'This MOONDAY does not ask anyone to sign in.',
		id: 'MOONDAY ini tidak meminta siapa pun untuk masuk.'
	},
	signOutFailed: {
		en: 'Signing out did not work. Please try again.',
		id: 'Gagal keluar. Silakan coba lagi.'
	},
	dataNotCounted: { en: 'Your data could not be counted.', id: 'Datamu tidak bisa dihitung.' },
	nothingDeleted: {
		en: 'Nothing was deleted. Please try again.',
		id: 'Tidak ada yang dihapus. Silakan coba lagi.'
	},
	passphraseNeeded: {
		en: 'This backup is protected. Enter its passphrase.',
		id: 'Cadangan ini terlindungi. Masukkan frasa sandinya.'
	},
	backupNotRestored: {
		en: 'The backup could not be restored. Your data was not changed.',
		id: 'Cadangannya tidak bisa dipulihkan. Datamu tidak diubah.'
	},
	notNoted: { en: 'That could not be noted.', id: 'Itu tidak bisa dicatat.' },
	reflectionsNotLoaded: {
		en: 'Your reflections could not be loaded.',
		id: 'Renunganmu tidak bisa dimuat.'
	},
	wrongDate: { en: 'Date must be in YYYY-MM-DD format', id: 'Tanggal harus berbentuk YYYY-MM-DD' },
	dailyNotSaved: {
		en: 'The daily reflection could not be saved.',
		id: 'Renungan harian tidak bisa disimpan.'
	},
	reflectionNotDeleted: {
		en: 'The reflection could not be deleted.',
		id: 'Renungannya tidak bisa dihapus.'
	},
	otherPasswordNotChanged: {
		en: 'The password was not changed.',
		id: 'Kata sandinya tidak berubah.'
	},
	accountNotRemoved: { en: 'The account could not be removed.', id: 'Akunnya tidak bisa dihapus.' },
	accountsNotLoaded: {
		en: 'The accounts could not be loaded.',
		id: 'Akun-akunnya tidak bisa dimuat.'
	},
	accountNotCreated: { en: 'The account could not be created.', id: 'Akunnya tidak bisa dibuat.' },
	nameTaken: { en: 'That name is already in use.', id: 'Nama itu sudah dipakai.' },
	patternsUnavailable: {
		en: 'Patterns are not available right now.',
		id: 'Pola belum tersedia saat ini.'
	},
	reflectionUnreadable: {
		en: 'The reflection came back unreadable. Please try again.',
		id: 'Renungannya tidak bisa dibaca. Silakan coba lagi.'
	},
	conversationsNotLoaded: {
		en: 'Your saved conversations could not be loaded.',
		id: 'Percakapan yang tersimpan tidak bisa dimuat.'
	},
	conversationNotCreated: {
		en: 'A new conversation could not be created.',
		id: 'Percakapan baru tidak bisa dibuat.'
	},
	contentEmpty: { en: 'Content cannot be empty', id: 'Isinya tidak boleh kosong' },
	contentTooLong: { en: 'Content is too long', id: 'Isinya terlalu panjang' },
	confidenceTooLow: {
		en: 'Confidence score must be at least 0.7 to save memory.',
		id: 'Ingatan hanya disimpan dengan keyakinan sedikitnya 0,7.'
	},
	sensitiveMemory: {
		en: 'This looks like a secret, a health detail or an exact address. MOONDAY does not keep those.',
		id: 'Ini tampak seperti rahasia, rincian kesehatan, atau alamat lengkap. MOONDAY tidak menyimpan yang seperti itu.'
	},
	/** Next to the support card. */
	memoryAboutDanger: {
		en: 'MOONDAY does not keep this, so that it never comes up again on its own. It is better in the hands of somebody you trust.',
		id: 'MOONDAY tidak menyimpan ini, supaya tidak muncul lagi begitu saja. Lebih baik ceritakan ke orang yang kamu percaya.'
	},
	memoryKnownExactly: {
		en: 'MOONDAY already remembers exactly this.',
		id: 'MOONDAY sudah mengingat persis ini.'
	},
	memoryKnownClosely: {
		en: 'MOONDAY already remembers something very close.',
		id: 'MOONDAY sudah mengingat sesuatu yang sangat mirip.'
	},
	memoryKnownAs: {
		en: (message: string, title: string) => `${message} It is called “${title}”.`,
		id: (message, title) => `${message} Namanya “${title}”.`
	},
	memoriesNotLoaded: {
		en: 'Your memories could not be loaded.',
		id: 'Ingatanmu tidak bisa dimuat.'
	},
	memoryNotSaved: { en: 'The memory could not be saved.', id: 'Ingatannya tidak bisa disimpan.' },
	memoryNotUpdated: {
		en: 'The memory could not be updated.',
		id: 'Ingatannya tidak bisa diperbarui.'
	},
	memoryNotDeleted: {
		en: 'The memory could not be deleted.',
		id: 'Ingatannya tidak bisa dihapus.'
	},
	nameEmpty: { en: 'Name cannot be empty', id: 'Nama tidak boleh kosong' },
	nameTooLong: { en: 'Name is too long', id: 'Nama terlalu panjang' },
	bioTooLong: { en: 'The text about you is too long', id: 'Teks tentang kamu terlalu panjang' },
	occupationTooLong: { en: 'Occupation is too long', id: 'Pekerjaan terlalu panjang' },
	profileChanged: {
		en: (there: string) =>
			`This was changed on another device in the meantime${there && `, to ${there}`}. Save again to put yours in its place.`,
		id: (there) =>
			`Ini sudah diubah di perangkat lain sementara itu${there && `, menjadi ${there}`}. Simpan lagi untuk memakai punyamu.`
	},
	profileNotSaved: {
		en: 'Your profile could not be saved. Please try again.',
		id: 'Profilmu tidak bisa disimpan. Silakan coba lagi.'
	},
	wrongPassphrase: {
		en: 'The passphrase does not open this backup, or the file was changed.',
		id: 'Frasa sandinya tidak membuka cadangan ini, atau berkasnya sudah diubah.'
	},
	notABackup: {
		en: 'This file is not a MOONDAY backup.',
		id: 'Berkas ini bukan cadangan MOONDAY.'
	},
	backupTooNew: {
		en: 'This backup was made by a newer version of MOONDAY. Update MOONDAY, then restore it.',
		id: 'Cadangan ini dibuat oleh MOONDAY yang lebih baru. Perbarui MOONDAY, lalu pulihkan.'
	},
	backupDamaged: {
		en: (place: string, code: string) => `This backup is damaged: ${place} is not valid (${code}).`,
		id: (place, code) => `Cadangan ini rusak: ${place} tidak valid (${code}).`
	},
	characterNeedsName: { en: 'Give it a name', id: 'Beri nama' },
	descriptionTooLong: { en: 'The description is too long', id: 'Deskripsinya terlalu panjang' },
	guideTooLong: { en: 'The style is too long', id: 'Gayanya terlalu panjang' },
	modelCannotSee: {
		en: (model: string) =>
			`“${model}” cannot look at pictures. Describe it in words, or set OLLAMA_MODEL to a model that can see.`,
		id: (model) =>
			`“${model}” tidak bisa melihat gambar. Gambarkan dengan kata-kata, atau atur OLLAMA_MODEL ke model yang bisa melihat.`
	},
	modelInCloud: {
		en: (model: string) =>
			`“${model}” runs in Ollama's cloud and not on your machine, so MOONDAY does not use it. Choose a model you have pulled.`,
		id: (model) =>
			`“${model}” berjalan di cloud Ollama dan bukan di mesinmu, jadi MOONDAY tidak memakainya. Pilih model yang sudah kamu unduh.`
	},
	ollamaSilent: {
		en: (address: string) => `Ollama does not answer at ${address}. Is it running?`,
		id: (address) => `Ollama tidak menjawab di ${address}. Apakah sedang berjalan?`
	},
	ollamaElsewhere: {
		en: (address: string) =>
			`OLLAMA_BASE_URL has to be on this machine or your own network; ${address} is not.`,
		id: (address) =>
			`OLLAMA_BASE_URL harus berada di mesin ini atau jaringanmu sendiri; ${address} tidak.`
	},
	modelMissing: {
		en: (model: string) =>
			`Ollama does not have the model “${model}”. Get it with: ollama pull ${model}`,
		id: (model) => `Ollama tidak punya model “${model}”. Dapatkan dengan: ollama pull ${model}`
	},
	chooseForMedia: {
		en: 'The service you chose cannot look at this. Choose one that can under Settings, and send it again.',
		id: 'Layanan yang kamu pilih tidak bisa melihat ini. Pilih yang bisa di Pengaturan, lalu kirim lagi.'
	},
	passwordUnchanged: {
		en: 'That is the password you already have. Choose another one.',
		id: 'Itu kata sandimu yang sekarang. Pilih yang lain.'
	},
	notLocal: {
		en: 'MOONDAY_LOCAL_ONLY is on, so only the model on this machine answers.',
		id: 'MOONDAY_LOCAL_ONLY menyala, jadi hanya model di mesin ini yang menjawab.'
	},
	characterChanged: {
		en: 'This character was changed since, perhaps on another device. Copy what you have written here, then open it again.',
		id: 'Karakter ini sudah berubah, mungkin di perangkat lain. Salin dulu yang kamu tulis di sini, lalu buka lagi.'
	},
	memoryChanged: {
		en: 'This memory has changed since, perhaps on another device. Look at what it says now first.',
		id: 'Ingatan ini sudah berubah, mungkin di perangkat lain. Lihat dulu isinya yang sekarang.'
	},
	passwordTooLong: { en: 'This password is too long.', id: 'Kata sandi ini terlalu panjang.' },
	proxyInBetween: {
		en: (setting: string, address: string, exceptions: string) =>
			`${setting} is set, so this would not stay on your network. Add ${address} to ${exceptions}.`,
		id: (setting, address, exceptions) =>
			`${setting} diatur, jadi ini tidak akan tetap di jaringanmu. Tambahkan ${address} ke ${exceptions}.`
	},
	searchFailed: {
		en: 'The search did not work. Please try again.',
		id: 'Pencarian gagal. Silakan coba lagi.'
	},
	dayNotLoaded: { en: 'This day could not be loaded.', id: 'Hari ini tidak bisa dimuat.' }
});

/** What was asked for is not there, or belongs to somebody else. */
export const missing = messages({
	account: { en: 'Account not found.', id: 'Akun tidak ditemukan.' },
	character: { en: 'Character not found.', id: 'Karakter tidak ditemukan.' },
	checkIn: { en: 'Check-in not found.', id: 'Catatan tidak ditemukan.' },
	conversation: { en: 'Conversation not found.', id: 'Percakapan tidak ditemukan.' },
	entry: { en: 'Entry not found.', id: 'Entri tidak ditemukan.' },
	feedback: { en: 'Feedback not found.', id: 'Penilaian tidak ditemukan.' },
	memory: { en: 'Memory not found.', id: 'Ingatan tidak ditemukan.' },
	message: { en: 'Message not found.', id: 'Pesan tidak ditemukan.' },
	pattern: { en: 'Pattern not found.', id: 'Pola tidak ditemukan.' },
	reflection: { en: 'Reflection not found.', id: 'Renungan tidak ditemukan.' },
	response: { en: 'Response not found.', id: 'Jawaban tidak ditemukan.' },
	weeklyReflection: { en: 'Weekly reflection not found.', id: 'Renungan mingguan tidak ditemukan.' }
});
