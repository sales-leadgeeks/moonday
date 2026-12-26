import { messages } from '../define';

/** Only the page itself loads these: they are long, and every other page would wait for them. */
export const privacyPage = messages({
	nobodyVision: {
		en: 'Nobody: no service that can look at them is set up',
		id: 'Tidak ada: belum ada layanan yang bisa melihatnya'
	},
	sharingOne: {
		en: 'Your message is also used to name its mood, to notice whether somebody may be in danger, to suggest memories and a title, and to keep the recap of a long conversation.',
		id: 'Pesanmu juga dipakai untuk mengenali suasananya, memperhatikan apakah ada yang mungkin dalam bahaya, menyarankan ingatan dan judul, serta merangkum percakapan yang panjang.'
	},
	sharingLocal: {
		en: (service: string) =>
			`These jobs stay with ${service} on your own machine: naming the mood of your message, noticing whether somebody may be in danger, suggesting memories and titles, and the recap of a long conversation. When you choose another service to answer, that one gets all of this, including what ${service} answered before.`,
		id: (service) =>
			`Pekerjaan ini tetap pada ${service} di mesinmu sendiri: mengenali suasana pesanmu, memperhatikan apakah ada yang mungkin dalam bahaya, menyarankan ingatan dan judul, serta merangkum percakapan yang panjang. Kalau kamu memilih layanan lain untuk menjawab, layanan itu menerima semua ini, termasuk yang sebelumnya dijawab ${service}.`
	},
	sharingMany: {
		en: 'These services share the work: one writes the reply, another may name the mood of your message, notice whether somebody may be in danger, suggest memories and titles, keep the recap of a long conversation, or step in when the first does not answer.',
		id: 'Layanan-layanan ini berbagi tugas: satu menulis jawaban, yang lain bisa mengenali suasana pesanmu, memperhatikan apakah ada yang mungkin dalam bahaya, menyarankan ingatan dan judul, merangkum percakapan yang panjang, atau menggantikan kalau yang pertama tidak menjawab.'
	},
	whenMessage: { en: 'When you send a message', id: 'Saat kamu mengirim pesan' },
	whenMessageDetail: {
		en: (sharing: string) =>
			`Your message, the recent part of that conversation with a recap of what came before, your profile, the approved memories that fit, and, if you made it yourself, the description of your companion. MOONDAY does not keep passwords, health details or addresses that it recognises, so those are not among the memories. The time zone of your device and the time there go along, so that “tonight” means something. ${sharing} To suggest a change to something it already knows, MOONDAY also sends up to eight memories close to your message.`,
		id: (sharing) =>
			`Pesanmu, bagian terbaru percakapan itu dengan rangkuman dari yang sebelumnya, profilmu, ingatan yang kamu setujui yang cocok, dan deskripsi pendampingmu kalau kamu membuatnya sendiri. MOONDAY tidak menyimpan kata sandi, rincian kesehatan, atau alamat yang dikenalinya, jadi semua itu tidak ada di antara ingatanmu. Zona waktu perangkatmu dan jam di sana ikut dikirim, supaya “malam ini” ada artinya. ${sharing} Untuk menyarankan perubahan pada sesuatu yang sudah diketahuinya, MOONDAY juga mengirim paling banyak delapan ingatan yang dekat dengan pesanmu.`
	},
	whenReflection: { en: 'When a reflection is written', id: 'Saat renungan ditulis' },
	whenReflectionDetail: {
		en: 'For a day: its check-ins with your notes, and its messages. For a week: only numbers, such as your average mood per day and the feelings that came up most.',
		id: 'Untuk satu hari: catatan suasana hatimu dan pesan-pesan hari itu. Untuk satu minggu: hanya angka, seperti rata-rata suasana hati per hari dan perasaan yang paling sering muncul.'
	},
	whenPreview: { en: 'When you try out a character', id: 'Saat kamu mencoba karakter' },
	whenPreviewDetail: {
		en: 'The words you try, and the description of the character. Nothing else about you.',
		id: 'Kata-kata yang kamu coba, dan deskripsi karakternya. Tidak ada yang lain tentangmu.'
	},
	whenFirstStarted: { en: 'When MOONDAY first starts', id: 'Saat MOONDAY pertama kali dijalankan' },
	modelLibrary: {
		en: 'Hugging Face, a library of models',
		id: 'Hugging Face, perpustakaan model'
	},
	whenFirstStartedDetail: {
		en: 'Nothing about you. The small model that finds memories by meaning is downloaded once, and then works on this machine.',
		id: 'Tidak ada tentangmu. Model kecil yang mencari ingatan menurut maknanya diunduh sekali, lalu bekerja di mesin ini.'
	},
	whenPhoto: { en: 'When you attach a photo', id: 'Saat kamu melampirkan foto' },
	whenPhotoDetail: {
		en: 'The photo, and everything that goes with any message. Where and when a photo was taken is taken out of it first; a GIF goes as it is.',
		id: 'Fotonya, dan semua yang menyertai setiap pesan. Tempat dan waktu pengambilan foto dibuang lebih dulu; GIF dikirim apa adanya.'
	},
	whenVideo: { en: 'When you attach a video', id: 'Saat kamu melampirkan video' },
	whenVideoDetail: {
		en: 'The video, and everything that goes with any message. It goes as it is: a phone may have written the place and time into the file.',
		id: 'Videonya, dan semua yang menyertai setiap pesan. Video dikirim apa adanya: ponsel mungkin menuliskan tempat dan waktu di dalam berkasnya.'
	},
	whenDictate: { en: 'When you dictate', id: 'Saat kamu mendikte' },
	nobodyDictation: {
		en: 'Nobody: dictation is not set up',
		id: 'Tidak ada: dikte belum disiapkan'
	},
	whenDictateDetail: {
		en: 'The recording, to turn it into text. Not while a model on your own machine answers: dictation is off then.',
		id: 'Rekamannya, untuk diubah menjadi teks. Tidak selama model di mesinmu sendiri yang menjawab: dikte dimatikan.'
	},
	neverRecords: { en: 'MOONDAY does not record anything.', id: 'MOONDAY tidak merekam apa pun.' },
	whenResearch: { en: 'When you turn on web research', id: 'Saat kamu menyalakan riset web' },
	noSearchService: {
		en: 'No search service is set up',
		id: 'Belum ada layanan pencarian yang disiapkan'
	},
	noResearchLocal: {
		en: 'MOONDAY does not search the web, and does not open links you share.',
		id: 'MOONDAY tidak mencari di web dan tidak membuka tautan yang kamu bagikan.'
	},
	whenResearchDetail: {
		en: 'Search words. The AI service picks them from what you wrote, or searches the web itself. Pages that are read, and links you preview, see this server’s address.',
		id: 'Kata pencarian. Layanan AI memilihnya dari tulisanmu, atau mencari sendiri di web. Halaman yang dibaca, dan tautan yang kamu pratinjau, melihat alamat server ini.'
	},
	whenSpoken: { en: 'When a reply is read aloud', id: 'Saat jawaban dibacakan' },
	nobodySpoken: {
		en: 'Nobody in English, if Kokoro runs here',
		id: 'Tidak ada untuk bahasa Inggris, kalau Kokoro berjalan di sini'
	},
	spokenElsewhere: {
		en: (host: string) => `Kokoro on ${host}, in English`,
		id: (host: string) => `Kokoro di ${host}, untuk bahasa Inggris`
	},
	whenSpokenLocal: {
		en: 'Otherwise, and in other languages, your browser speaks, with voices that are on your device.',
		id: 'Selain itu, dan untuk bahasa lain, browsermu yang berbicara, dengan suara yang ada di perangkatmu.'
	},
	whenSpokenDetail: {
		en: 'Otherwise, and in other languages, your browser speaks. By itself it only uses voices that are on your device. Some voices are made online from the text; one of those speaks only when you pick it or ask for a reply to be read.',
		id: 'Selain itu, dan untuk bahasa lain, browsermu yang berbicara. Dengan sendirinya ia hanya memakai suara yang ada di perangkatmu. Sebagian suara dibuat secara online dari teksnya; suara seperti itu hanya berbicara kalau kamu memilihnya atau meminta sebuah jawaban dibacakan.'
	},
	staysLocal: {
		en: 'This MOONDAY is set to stay local. Everything below happens on the machine it runs on, or on your own network, and nothing is sent to an online service.',
		id: 'MOONDAY ini diatur untuk tetap lokal. Semua di bawah ini terjadi di mesin tempat ia berjalan, atau di jaringanmu sendiri, dan tidak ada yang dikirim ke layanan online.'
	},
	ownRules: {
		en: 'These services have their own rules about what they keep. Recalling memories and working out your trends happen on this machine.',
		id: 'Layanan-layanan ini punya aturan sendiri tentang apa yang mereka simpan. Mengingat kembali dan menghitung trenmu terjadi di mesin ini.'
	},
	passphraseTooShort: {
		en: (count: number) => `Use at least ${count} characters. A few unrelated words work well.`,
		id: (count) =>
			`Gunakan sedikitnya ${count} karakter. Beberapa kata yang tidak berhubungan sudah bagus.`
	},
	backupDownloaded: { en: 'Your backup was downloaded.', id: 'Cadanganmu sudah diunduh.' },
	backupFailed: {
		en: 'The backup could not be created. Is MOONDAY running?',
		id: 'Cadangan tidak bisa dibuat. Apakah MOONDAY sedang berjalan?'
	},
	backupPassphrase: {
		en: 'Passphrase for an encrypted backup',
		id: 'Frasa sandi untuk cadangan terenkripsi'
	},
	backupPassphraseHint: {
		en: 'Keep it somewhere safe. Without it nobody can open the backup, MOONDAY included.',
		id: 'Simpan di tempat yang aman. Tanpa itu tidak ada yang bisa membuka cadangannya, termasuk MOONDAY.'
	},
	encrypting: { en: 'Encrypting…', id: 'Mengenkripsi…' },
	downloadBackup: { en: 'Download encrypted backup', id: 'Unduh cadangan terenkripsi' },
	readableNote: {
		en: 'Everything listed above. The JSON file can be restored here later; the Markdown file is for reading. Anyone who has the file can read it, so keep it private.',
		id: 'Semua yang tercantum di atas. Berkas JSON bisa dipulihkan di sini nanti; berkas Markdown untuk dibaca. Siapa pun yang punya berkasnya bisa membacanya, jadi jaga baik-baik.'
	},
	downloadJson: { en: 'Download JSON', id: 'Unduh JSON' },
	downloadMarkdown: { en: 'Download Markdown', id: 'Unduh Markdown' },
	merge: { en: 'Add what is missing', id: 'Tambahkan yang belum ada' },
	mergeNote: {
		en: 'Everything you have now stays as it is.',
		id: 'Semua yang kamu punya sekarang tetap seperti adanya.'
	},
	replace: { en: 'Replace everything', id: 'Ganti semuanya' },
	replaceNote: {
		en: 'What you have now is removed first. You end up with the backup and nothing else.',
		id: 'Yang kamu punya sekarang dihapus dulu. Hasilnya hanya isi cadangan, tidak ada yang lain.'
	},
	nothingToAdd: {
		en: 'You already have everything in this backup.',
		id: 'Kamu sudah punya semua yang ada di cadangan ini.'
	},
	alreadyHere: { en: 'Already here', id: 'Sudah ada' },
	leftDifferent: {
		en: (what: string) =>
			`No longer here as in this file, and left alone: ${what}. “Replace everything” brings that back, and removes what came since.`,
		id: (what) =>
			`Di sini sudah tidak seperti di berkas ini, dan dibiarkan: ${what}. “Ganti semuanya” mengembalikannya, dan menghapus yang datang sesudahnya.`
	},
	removed: { en: 'Removed', id: 'Dihapus' },
	fileUnreadable: { en: 'This file could not be read.', id: 'Berkas ini tidak bisa dibaca.' },
	restored: { en: (what: string) => `Restored ${what}.`, id: (what) => `Dipulihkan: ${what}.` },
	nothingRestored: {
		en: 'Your data already had everything in this backup.',
		id: 'Datamu sudah memuat semua yang ada di cadangan ini.'
	},
	restoreUnclear: {
		en: 'MOONDAY did not answer. Check that it is running, then preview again to see where things stand.',
		id: 'MOONDAY tidak menjawab. Periksa apakah ia berjalan, lalu lihat pratinjau lagi untuk mengetahui keadaannya.'
	},
	chooseAnother: { en: 'Choose another file', id: 'Pilih berkas lain' },
	chooseFile: { en: 'Choose a backup file', id: 'Pilih berkas cadangan' },
	thisPassphrase: { en: 'Passphrase of this backup', id: 'Frasa sandi cadangan ini' },
	howToRestore: { en: 'How to restore', id: 'Cara memulihkan' },
	previewCaption: {
		en: 'What restoring this file would do',
		id: 'Apa yang akan dilakukan pemulihan berkas ini'
	},
	kind: { en: 'Kind', id: 'Jenis' },
	inFile: { en: 'In file', id: 'Di berkas' },
	added: { en: 'Added', id: 'Ditambahkan' },
	profileChanges: {
		en: (parts: string) => `About you, this changes ${parts}.`,
		id: (parts) => `Tentang dirimu, ini mengubah ${parts}.`
	},
	newEmergencyNumber: {
		en: (number: string) =>
			`The number to call in an emergency becomes ${number}. Go on only if that is the right one.`,
		id: (number) =>
			`Nomor untuk keadaan darurat menjadi ${number}. Lanjutkan hanya kalau nomor itu benar.`
	},
	noEmergencyNumber: {
		en: 'The number you set for an emergency is taken away.',
		id: 'Nomor yang kamu atur untuk keadaan darurat akan hilang.'
	},
	unreadableEntries: {
		en: (count: number) =>
			count === 1
				? '1 entry was already unreadable when this backup was made.'
				: `${count} entries were already unreadable when this backup was made.`,
		id: (count) => `${count} entri sudah tidak terbaca saat cadangan ini dibuat.`
	},
	restoring: { en: 'Restoring…', id: 'Memulihkan…' },
	restoreThis: { en: 'Restore this backup', id: 'Pulihkan cadangan ini' },
	readingFile: { en: 'Reading the file…', id: 'Membaca berkas…' },
	previewIt: { en: 'Preview', id: 'Pratinjau' },
	nothingYet: {
		en: 'Nothing changes until you confirm.',
		id: 'Tidak ada yang berubah sampai kamu mengonfirmasi.'
	},
	replaceTitle: {
		en: 'Replace everything with this backup?',
		id: 'Ganti semuanya dengan cadangan ini?'
	},
	replaceDescription: {
		en: (what: string) => `This removes ${what}, then restores the backup. It cannot be undone.`,
		id: (what) => `Ini menghapus ${what}, lalu memulihkan cadangannya. Tidak bisa dibatalkan.`
	},
	replaceEmpty: {
		en: 'This restores the backup over an empty MOONDAY.',
		id: 'Ini memulihkan cadangan ke MOONDAY yang masih kosong.'
	},
	conversations: { en: 'Conversations', id: 'Percakapan' },
	conversationsNote: {
		en: 'What you and MOONDAY wrote, and how you rated replies.',
		id: 'Yang kamu dan MOONDAY tulis, dan penilaianmu atas jawabannya.'
	},
	conversationsKeep: {
		en: 'Memories you approved stay, and so do the reflections on your days.',
		id: 'Ingatan yang kamu setujui tetap ada, begitu juga renungan tentang hari-harimu.'
	},
	memories: { en: 'Memories', id: 'Ingatan' },
	memoriesNote: {
		en: 'Only what you approved or wrote yourself.',
		id: 'Hanya yang kamu setujui atau tulis sendiri.'
	},
	memoriesGone: {
		en: 'MOONDAY will no longer recall any of them.',
		id: 'MOONDAY tidak akan mengingatnya lagi.'
	},
	moodsNote: {
		en: 'Your moods, energy, stress and notes.',
		id: 'Suasana hati, energi, stres, dan catatanmu.'
	},
	moodsGone: {
		en: 'Your mood timeline starts over.',
		id: 'Lini masa suasana hatimu mulai dari awal.'
	},
	journalEntries: { en: 'Journal entries', id: 'Entri jurnal' },
	journalNote: {
		en: 'What you wrote for yourself, drafts included.',
		id: 'Yang kamu tulis untuk dirimu sendiri, termasuk drafnya.'
	},
	journalKeep: {
		en: 'The check-ins and conversations they point to stay.',
		id: 'Catatan suasana hati dan percakapan yang ditunjuknya tetap ada.'
	},
	reflections: { en: 'Reflections', id: 'Renungan' },
	reflectionsNote: {
		en: 'Daily and weekly summaries, with your corrections, and which patterns you said were not you.',
		id: 'Rangkuman harian dan mingguan, dengan koreksimu, dan pola yang menurutmu bukan dirimu.'
	},
	reflectionsKeep: {
		en: 'The conversations and check-ins behind them stay.',
		id: 'Percakapan dan catatan di baliknya tetap ada.'
	},
	characters: { en: 'Your characters', id: 'Karaktermu' },
	charactersNote: {
		en: 'The companions you made yourself.',
		id: 'Pendamping yang kamu buat sendiri.'
	},
	profile: { en: 'Profile', id: 'Profil' },
	profileNote: {
		en: 'Your name, bio, occupation, how you like to be spoken to, and check-in preferences.',
		id: 'Nama, tentang kamu, pekerjaan, cara kamu ingin diajak bicara, dan pengaturan ajakan harian.'
	},
	profileGone: {
		en: 'MOONDAY will not know your name or your local emergency number.',
		id: 'MOONDAY tidak akan tahu namamu atau nomor darurat setempatmu.'
	},
	deleteUnclear: {
		en: 'MOONDAY did not answer, so this may or may not have worked. What is still there is shown above.',
		id: 'MOONDAY tidak menjawab, jadi ini mungkin berhasil, mungkin tidak. Yang masih ada tampak di atas.'
	},
	nothingStored: { en: 'Nothing stored', id: 'Tidak ada yang tersimpan' },
	somethingStored: { en: 'Something stored', id: 'Ada yang tersimpan' },
	storedSince: {
		en: (what: string, day: string) => `${what}, since ${day}`,
		id: (what, day) => `${what}, sejak ${day}`
	},
	deleteKind: { en: (kind: string) => `Delete ${kind}`, id: (kind) => `Hapus ${kind}` },
	deleting: { en: 'Deleting…', id: 'Menghapus…' },
	deleteKindTitle: { en: (kind: string) => `Delete your ${kind}?`, id: (kind) => `Hapus ${kind}?` },
	deleteKindDescription: {
		en: (what: string, consequence: string) =>
			`${what ? `This removes ${what}. ` : ''}${consequence} It cannot be undone, except from a backup.`,
		id: (what, consequence) =>
			`${what ? `Ini menghapus ${what}. ` : ''}${consequence} Tidak bisa dibatalkan, kecuali dari cadangan.`
	},
	deletionUnconfirmed: {
		en: 'MOONDAY did not confirm that your data was deleted. Check below what is still there, then try again.',
		id: 'MOONDAY tidak memastikan bahwa datamu sudah dihapus. Periksa di bawah apa yang masih ada, lalu coba lagi.'
	},
	encryptedTitle: { en: 'Encrypted in the database', id: 'Terenkripsi di basis data' },
	encryptedNote: {
		en: 'What is written in words: messages, titles, recaps, memories, check-in notes, journal entries, reflections, the characters you made, and the name, bio and occupation in your profile. The key is in this server’s settings, not in the database.',
		id: 'Yang ditulis dengan kata-kata: pesan, judul, rangkuman, ingatan, catatan suasana hati, entri jurnal, renungan, karakter buatanmu, serta nama, tentang kamu, dan pekerjaan di profilmu. Kuncinya ada di pengaturan server ini, bukan di basis data.'
	},
	readableTitle: { en: 'Readable in the database', id: 'Terbaca di basis data' },
	readableDataNote: {
		en: 'Dates, mood names and scores, energy and stress levels, memory categories, the kinds of journal entries, the traits of characters you made, how you rated replies, which service wrote them, the names people sign in with, how you like to be spoken to, your check-in preferences with the local emergency number, and a numeric index that lets MOONDAY find memories by meaning. Someone with the database could learn something about you from these.',
		id: 'Tanggal, nama dan nilai suasana hati, tingkat energi dan stres, kategori ingatan, jenis entri jurnal, sifat karakter buatanmu, penilaianmu atas jawaban, layanan mana yang menulisnya, nama untuk masuk, cara kamu ingin diajak bicara, pengaturan ajakan harian dengan nomor darurat setempat, dan indeks angka yang membuat MOONDAY bisa menemukan ingatan lewat maknanya. Orang yang memegang basis datanya bisa mengetahui sesuatu tentangmu dari semua ini.'
	},
	browserTitle: { en: 'In this browser', id: 'Di browser ini' },
	browserNote: {
		en: 'Your appearance, language, voice, AI and check-in settings, which similar memories you decided to keep (as numbers, not words), and, where people sign in, cookies and an ID that tell this browser and its account apart. One of the cookies stays for a year, also after signing out. Words that have not reached MOONDAY yet are kept here in plain text until they are sent or thrown away. After seven days they are removed the next time MOONDAY is opened here. Never what MOONDAY already has: messages, memories, journal or check-ins.',
		id: 'Pengaturan tampilan, bahasa, suara, AI, dan ajakan harianmu, ingatan mirip mana yang kamu putuskan untuk disimpan (sebagai angka, bukan kata), dan, kalau harus masuk dulu, cookie serta sebuah ID untuk mengenali browser ini dan akunnya. Salah satu cookie tetap ada selama setahun, juga setelah keluar. Kata-kata yang belum sampai ke MOONDAY disimpan di sini sebagai teks biasa sampai terkirim atau dibuang. Setelah tujuh hari, semuanya dihapus begitu MOONDAY dibuka lagi di sini. Yang sudah ada di MOONDAY tidak pernah: pesan, ingatan, jurnal, dan catatan suasana hati.'
	},
	mediaTitle: { en: 'Photos, videos and audio', id: 'Foto, video, dan audio' },
	mediaNote: {
		en: 'are used for one reply and never saved. A reply can mention what was in them, and replies are saved.',
		id: 'dipakai untuk satu jawaban dan tidak pernah disimpan. Jawaban bisa menyebut isinya, dan jawaban disimpan.'
	},
	recordingsTitle: { en: 'Voice recordings', id: 'Rekaman suara' },
	recordingsNote: {
		en: 'are dropped as soon as they are text. The text is yours to edit or discard before you send it.',
		id: 'dibuang begitu menjadi teks. Teksnya bisa kamu ubah atau buang sebelum dikirim.'
	},
	linksTitle: { en: 'Shared links and files', id: 'Tautan dan berkas yang dibagikan' },
	linksNote: {
		en: 'are read for one reply. MOONDAY does not suggest memories from them.',
		id: 'dibaca untuk satu jawaban. MOONDAY tidak menyarankan ingatan darinya.'
	},
	servicesTitle: { en: 'How the services performed', id: 'Kinerja layanan' },
	servicesNote: {
		en: 'is noted for 90 days: which one was asked, how long it took and whether it worked. Nothing you wrote.',
		id: 'dicatat selama 90 hari: layanan mana yang ditanya, berapa lama, dan apakah berhasil. Tidak ada tulisanmu.'
	},
	pageTitle: { en: 'Privacy · MOONDAY', id: 'Privasi · MOONDAY' },
	eyebrow: { en: 'Yours alone', id: 'Hanya milikmu' },
	intro: {
		en: 'What MOONDAY keeps, who else sees it, and how to take it with you or make it disappear.',
		id: 'Apa yang disimpan MOONDAY, siapa lagi yang melihatnya, dan cara membawanya atau menghilangkannya.'
	},
	deleteEverything: { en: 'Delete everything', id: 'Hapus semuanya' },
	deleteEverythingNote: {
		en: (isMember: boolean) =>
			`${isMember ? 'All of the above, this browser’s settings and your account. You can only sign in again if the owner makes you a new one.' : 'All of the above and this browser’s settings. MOONDAY starts over as if you had never met.'} Backups that you downloaded or that somebody made of the server are yours to delete.`,
		id: (isMember) =>
			`${isMember ? 'Semua yang di atas, pengaturan browser ini, dan akunmu. Kamu baru bisa masuk lagi kalau pemilik membuatkan akun baru.' : 'Semua yang di atas dan pengaturan browser ini. MOONDAY mulai dari awal seolah kalian belum pernah bertemu.'} Cadangan yang sudah kamu unduh atau yang dibuat dari server perlu dihapus sendiri.`
	},
	deleteEverythingTitle: {
		en: 'Delete everything MOONDAY knows about you?',
		id: 'Hapus semua yang MOONDAY tahu tentangmu?'
	},
	deleteEverythingDescription: {
		en: (isMember: boolean) =>
			`Conversations, memories, check-ins, journal, reflections, your characters, your profile${isMember ? ', your account' : ''} and this browser’s settings. It cannot be undone, except from a backup you have downloaded.`,
		id: (isMember) =>
			`Percakapan, ingatan, catatan suasana hati, jurnal, renungan, karaktermu, profilmu${isMember ? ', akunmu' : ''}, dan pengaturan browser ini. Tidak bisa dibatalkan, kecuali dari cadangan yang sudah kamu unduh.`
	},
	fileTooLarge: {
		en: 'This file is too large to be restored here.',
		id: 'Berkas ini terlalu besar untuk dipulihkan di sini.'
	},
	notABackup: {
		en: 'This file is not a MOONDAY backup. Choose the JSON file, not the Markdown one.',
		id: 'Berkas ini bukan cadangan MOONDAY. Pilih berkas JSON, bukan yang Markdown.'
	},
	kindDeleted: { en: (kind: string) => `${kind} deleted.`, id: (kind) => `${kind} dihapus.` },
	keepsTitle: { en: 'What MOONDAY keeps', id: 'Yang disimpan MOONDAY' },
	keepsNote: {
		en: 'Until you delete it. Nothing expires on its own.',
		id: 'Sampai kamu menghapusnya. Tidak ada yang hilang sendiri.'
	},
	leavesTitle: { en: 'What leaves this machine', id: 'Yang keluar dari mesin ini' },
	notKeptTitle: { en: 'What is not kept', id: 'Yang tidak disimpan' },
	protectionTitle: { en: 'How it is protected', id: 'Cara melindunginya' },
	takeTitle: { en: 'Take it with you', id: 'Bawa bersamamu' },
	bringTitle: { en: 'Bring it back', id: 'Kembalikan' },
	bringNote: {
		en: 'Restore a JSON or encrypted backup made by this or another MOONDAY.',
		id: 'Pulihkan cadangan JSON atau terenkripsi dari MOONDAY ini atau yang lain.'
	},
	whenLink: { en: 'When you share a link', id: 'Saat kamu membagikan tautan' },
	whenLinkDetail: {
		en: 'The site sees this server’s address, and only after you confirm. The beginning of the page then goes along with your message.',
		id: 'Situsnya melihat alamat server ini, dan hanya setelah kamu mengonfirmasi. Bagian awal halamannya lalu ikut dikirim bersama pesanmu.'
	}
});
