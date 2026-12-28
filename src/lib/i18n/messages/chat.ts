import { messages } from '../define';

export const chat = messages({
	shorter: { en: 'Shorter', id: 'Lebih singkat' },
	askShorter: {
		en: 'Please make your previous response shorter and clearer.',
		id: 'Tolong buat jawabanmu yang tadi lebih singkat dan lebih jelas.'
	},
	warmer: { en: 'Warmer', id: 'Lebih hangat' },
	askWarmer: {
		en: 'Please make your previous response warmer and more reassuring, without becoming dramatic.',
		id: 'Tolong buat jawabanmu yang tadi lebih hangat dan menenangkan, tanpa berlebihan.'
	},
	funnier: { en: 'Funnier', id: 'Lebih lucu' },
	askFunnier: {
		en: 'Please make your previous response a little funnier and lightly witty, never mean.',
		id: 'Tolong buat jawabanmu yang tadi sedikit lebih lucu dan jenaka, tapi jangan menyindir.'
	},
	moreDirect: { en: 'More direct', id: 'Lebih langsung' },
	askMoreDirect: {
		en: 'Please make your previous response more direct and concise.',
		id: 'Tolong buat jawabanmu yang tadi lebih langsung dan ringkas.'
	},
	morePractical: { en: 'More practical', id: 'Lebih praktis' },
	askMorePractical: {
		en: 'Please turn your previous response into practical next steps.',
		id: 'Tolong ubah jawabanmu yang tadi menjadi langkah-langkah praktis.'
	},
	goDeeper: { en: 'Go deeper', id: 'Lebih dalam' },
	askGoDeeper: {
		en: 'Please go deeper on your previous response.',
		id: 'Tolong gali lebih dalam jawabanmu yang tadi.'
	},
	savedReplyTitle: {
		en: (day: string) => `MOONDAY reflection — ${day}`,
		id: (day) => `Renungan MOONDAY — ${day}`
	},
	editMessage: { en: 'Edit message', id: 'Ubah pesan' },
	editWentOn: {
		en: 'The conversation went on after this. In a new one, everything here stays as it is. Replacing deletes what follows.',
		id: 'Percakapan sudah berlanjut setelah ini. Di percakapan baru, semua di sini tetap seperti adanya. Kalau diganti, kelanjutannya dihapus.'
	},
	editElsewhere: { en: 'Say it in a new conversation', id: 'Katakan di percakapan baru' },
	editReplaces: { en: 'Replace what follows', id: 'Ganti kelanjutannya' },
	charactersLeft: {
		en: (count: number) => `${count} characters left`,
		id: (count) => `Sisa ${count} karakter`
	},
	charactersTooMany: {
		en: (count: number) => `${count} characters too long. You can send it in two messages.`,
		id: (count) => `Kelebihan ${count} karakter. Kamu bisa mengirimnya dalam dua pesan.`
	},
	messages: { en: 'Messages', id: 'Pesan' },
	answeringElsewhere: {
		en: 'MOONDAY is still answering in another conversation.',
		id: 'MOONDAY masih menjawab di percakapan lain.'
	},
	changeUnsent: { en: 'Change this unsent message', id: 'Ubah pesan yang tidak terkirim ini' },
	moodIsAGuess: {
		en: "MOONDAY's read of your message, not a diagnosis",
		id: 'Kesan MOONDAY dari pesanmu, bukan diagnosis'
	},
	sharedContext: { en: 'Shared context', id: 'Konteks yang dibagikan' },
	link: { en: 'Link', id: 'Tautan' },
	video: { en: 'Video', id: 'Video' },
	image: { en: 'Image', id: 'Gambar' },
	hideSharedContext: { en: 'Hide shared context note', id: 'Sembunyikan catatan konteks' },
	stopped: { en: 'Stopped', id: 'Dihentikan' },
	interrupted: { en: 'Interrupted', id: 'Terputus' },
	retryInterrupted: {
		en: 'Retry this interrupted reply',
		id: 'Coba lagi jawaban yang terputus ini'
	},
	nowAnswers: {
		en: (service: string) => `${service} answers from now on. You can change that in Settings.`,
		id: (service) => `Mulai sekarang ${service} yang menjawab. Kamu bisa mengubahnya di Pengaturan.`
	},
	waitingToSend: {
		en: 'This is sent as soon as the conversation is here.',
		id: 'Ini dikirim begitu percakapannya terbuka.'
	},
	notSent: { en: 'Not sent', id: 'Tidak terkirim' },
	lostContext: {
		en: 'What you attached was not kept. Choose “Change” to add it again.',
		id: 'Yang kamu lampirkan tidak disimpan. Pilih “Ubah” untuk menambahkannya lagi.'
	},
	sendThisAgain: { en: 'Send again: this message', id: 'Kirim lagi pesan ini' },
	sendAgain: { en: 'Send again', id: 'Kirim lagi' },
	discardUnsent: { en: 'Discard this unsent message', id: 'Buang pesan yang tidak terkirim ini' },
	generateAnother: { en: 'Generate another response', id: 'Buat jawaban lain' },
	regenerating: { en: 'Regenerating…', id: 'Membuat ulang…' },
	regenerate: { en: 'Regenerate', id: 'Buat ulang' },
	helpful: { en: 'Helpful', id: 'Membantu' },
	adjustResponse: { en: 'Adjust response', id: 'Sesuaikan jawaban' },
	moreResponseActions: { en: 'More response actions', id: 'Pilihan lain untuk jawaban ini' },
	speakResponse: { en: 'Speak response', id: 'Bacakan jawaban' },
	branchHere: { en: 'Branch here', id: 'Bercabang dari sini' },
	changeRating: { en: 'Change rating', id: 'Ubah penilaian' },
	clearRating: { en: 'Clear rating', id: 'Hapus penilaian' },
	needsWork: { en: 'Needs work', id: 'Kurang pas' },
	ratedStatus: {
		en: (rating: string) => `Thanks — rated ${rating}.`,
		id: (rating) => `Terima kasih — kamu menilainya: ${rating}.`
	},
	thanks: { en: 'Thanks —', id: 'Terima kasih —' },
	youRated: {
		en: (rating: string) => `You rated this: ${rating}`,
		id: (rating) => `Kamu menilainya: ${rating}`
	},
	changeYourRating: { en: 'Change your rating', id: 'Ubah penilaianmu' },
	clearYourRating: { en: 'Clear your rating', id: 'Hapus penilaianmu' },
	clearing: { en: 'Clearing…', id: 'Menghapus…' },
	responseFeedback: { en: 'Response feedback', id: 'Penilaian jawaban' },
	preparingVoice: {
		en: 'MOONDAY is preparing your voice…',
		id: 'MOONDAY sedang menyiapkan suara…'
	},
	transcribing: { en: 'Transcribing your recording…', id: 'Mengubah rekamanmu menjadi teks…' },
	startingMicrophone: { en: 'Starting microphone…', id: 'Menyalakan mikrofon…' },
	listeningTapWhenDone: {
		en: 'Listening… tap the microphone when you are done.',
		id: 'Mendengarkan… ketuk mikrofon kalau sudah selesai.'
	},
	transcriptReady: { en: 'Transcript ready to review.', id: 'Teksnya siap kamu periksa.' },
	addContextLong: {
		en: 'Add an image, link, or shared context',
		id: 'Tambahkan gambar, tautan, atau konteks bersama'
	},
	addContext: { en: 'Add context', id: 'Tambahkan konteks' },
	addImageOrLink: { en: 'Add image or link', id: 'Tambahkan gambar atau tautan' },
	bringSomething: { en: 'Bring something you saw', id: 'Bawa sesuatu yang kamu lihat' },
	listening: { en: 'Listening…', id: 'Mendengarkan…' },
	shareAThought: { en: 'Share a thought…', id: 'Ceritakan saja…' },
	suggestionsOff: {
		en: 'Memory suggestions are off for this message',
		id: 'Saran ingatan mati untuk pesan ini'
	},
	suggestionsTurnOff: {
		en: "Don't suggest memories from this message",
		id: 'Jangan sarankan ingatan dari pesan ini'
	},
	noResearchLocal: {
		en: 'MOONDAY stays on this machine, so it does not search the web',
		id: 'MOONDAY tetap di mesin ini, jadi tidak mencari di web'
	},
	noResearchBy: {
		en: (service: string) => `${service} does not search the web`,
		id: (service) => `${service} tidak mencari di web`
	},
	researchOn: { en: 'Web research enabled', id: 'Riset web menyala' },
	webResearch: { en: 'Web research', id: 'Riset web' },
	enableResearch: { en: 'Enable web research', id: 'Nyalakan riset web' },
	disableResearch: { en: 'Disable web research', id: 'Matikan riset web' },
	stopReply: { en: 'Stop this reply', id: 'Hentikan jawaban ini' },
	sendMessage: { en: 'Send message', id: 'Kirim pesan' },
	notUsedForSuggestions: {
		en: "This message won't be used for memory suggestions.",
		id: 'Pesan ini tidak akan dipakai untuk saran ingatan.'
	},
	dismissVoiceError: { en: 'Dismiss voice error', id: 'Tutup pesan kesalahan suara' },
	chattingWith: {
		en: (name: string) => `Chatting with ${name}`,
		id: (name) => `Mengobrol dengan ${name}`
	},
	openHistory: { en: 'Open conversation history', id: 'Buka riwayat percakapan' },
	collapseHistory: { en: 'Collapse conversation history', id: 'Tutup riwayat percakapan' },
	createSummary: {
		en: 'Create conversation summary and action items',
		id: 'Buat ringkasan percakapan dan langkah lanjutannya'
	},
	readingBack: { en: 'Reading back…', id: 'Membaca ulang…' },
	summary: { en: 'Summary', id: 'Ringkasan' },
	muteMoonday: { en: 'Mute MOONDAY voice', id: 'Matikan suara MOONDAY' },
	enableVoice: { en: 'Enable MOONDAY voice', id: 'Nyalakan suara MOONDAY' },
	openCompanionContext: { en: 'Open companion context', id: 'Buka konteks pendamping' },
	moreChatActions: { en: 'More chat actions', id: 'Pilihan obrolan lainnya' },
	muteVoice: { en: 'Mute voice', id: 'Matikan suara' },
	unmuteVoice: { en: 'Unmute voice', id: 'Nyalakan suara' },
	companionContext: { en: 'Companion context', id: 'Konteks pendamping' },
	responseLanguage: { en: 'Response language', id: 'Bahasa jawaban' },
	autoLanguage: { en: 'Auto language', id: 'Bahasa otomatis' },
	tryInstead: {
		en: (service: string) => `Try ${service} instead`,
		id: (service) => `Coba ${service} saja`
	},
	withoutResearch: { en: 'Continue without web search', id: 'Lanjutkan tanpa pencarian web' },
	ifItCannotWait: { en: 'If it cannot wait:', id: 'Kalau tidak bisa menunggu:' },
	dismissChatError: { en: 'Dismiss chat error', id: 'Tutup pesan kesalahan obrolan' },
	recapTitle: { en: 'Conversation recap', id: 'Rangkuman percakapan' },
	closeRecap: { en: 'Close the recap', id: 'Tutup rangkuman' },
	possibleNextSteps: { en: 'Possible next steps', id: 'Langkah yang mungkin berikutnya' },
	loadingEarlier: { en: 'Loading earlier messages…', id: 'Memuat pesan sebelumnya…' },
	loadingLater: { en: 'Loading later messages…', id: 'Memuat pesan sesudahnya…' },
	loadLater: { en: 'Load later messages', id: 'Muat pesan sesudahnya' },
	toNewest: { en: 'To the newest', id: 'Ke yang terbaru' },
	loadEarlier: { en: 'Load earlier messages', id: 'Muat pesan sebelumnya' },
	emptyGreeting: {
		en: (name: string) => `Hi, I’m ${name}. What’s on your mind?`,
		id: (name) => `Hai, aku ${name}. Apa yang sedang kamu pikirkan?`
	},
	startAnywhere: {
		en: 'Start anywhere. Messy thoughts are fully supported.',
		id: 'Mulai dari mana saja. Pikiran yang berantakan pun boleh.'
	},
	notAnswered: {
		en: (name: string) => `${name} has not answered this yet.`,
		id: (name) => `${name} belum menjawab ini.`
	},
	composerNotLoaded: {
		en: 'This part of MOONDAY could not be loaded. Trying again loads the page anew; what you typed stays.',
		id: 'Bagian MOONDAY ini tidak bisa dimuat. Mencoba lagi memuat ulang halaman; tulisanmu tetap ada.'
	},
	mayStillCome: {
		en: (name: string) => `${name} may still be answering…`,
		id: (name) => `${name} mungkin masih menjawab…`
	},
	getAReply: { en: 'Get a reply', id: 'Minta jawaban' },
	needAnOpening: { en: 'Need an opening line?', id: 'Butuh kalimat pembuka?' },
	borrowOne: {
		en: 'Borrow one. I won’t tell.',
		id: 'Pinjam saja satu. Aku tidak akan bilang siapa-siapa.'
	},
	bringDrama: { en: 'Bring me some internet drama', id: 'Bawakan aku drama dari internet' },
	isThinking: { en: 'is thinking...', id: 'sedang berpikir...' },
	closeCompanionContext: { en: 'Close companion context', id: 'Tutup konteks pendamping' },
	savedMemories: {
		en: (count: number) => `Saved Memories (${count})`,
		id: (count) => `Ingatan tersimpan (${count})`
	},
	noMemoriesYet: {
		en: 'No memories saved for review yet. When MOONDAY notices something worth keeping, it asks you first.',
		id: 'Belum ada ingatan tersimpan. Kalau MOONDAY menemukan sesuatu yang layak diingat, ia bertanya dulu kepadamu.'
	},
	activeCompanion: { en: 'Active companion', id: 'Pendamping aktif' },
	suggestFromThisChat: {
		en: 'Suggest memories from this chat',
		id: 'Sarankan ingatan dari obrolan ini'
	},
	suggestFromThisChatOff: {
		en: 'Off: nothing from this chat is suggested',
		id: 'Mati: tidak ada yang disarankan dari obrolan ini'
	},
	suggestFromThisChatOn: {
		en: 'Suggest memories for your review',
		id: 'Menyarankan ingatan untuk kamu periksa'
	},
	toggleMemories: {
		en: 'Toggle memories for this conversation',
		id: 'Nyalakan atau matikan ingatan untuk percakapan ini'
	},
	clearHistory: { en: 'Clear Chat History', id: 'Hapus riwayat obrolan' },
	threadDone: {
		en: 'Done. MOONDAY will not ask about it again.',
		id: 'Baik. MOONDAY tidak akan menanyakannya lagi.'
	},
	newDay: { en: 'A new day, a gentle choice', id: 'Hari baru, pilihan yang lembut' },
	thatIsDone: { en: 'That’s done', id: 'Itu sudah selesai' },
	reflectOnYesterday: {
		en: 'Help me reflect on yesterday before I begin today.',
		id: 'Bantu aku merenungkan kemarin sebelum memulai hari ini.'
	},
	reflect: { en: 'Reflect', id: 'Renungkan' },
	startFresh: { en: 'Start fresh', id: 'Mulai dari awal' },
	foundContext: {
		en: 'MOONDAY found context that may be useful later.',
		id: 'MOONDAY menemukan sesuatu yang mungkin berguna nanti.'
	},
	nothingWithoutYou: {
		en: 'Nothing is remembered or changed unless you choose it.',
		id: 'Tidak ada yang diingat atau diubah kecuali kamu memilihnya.'
	},
	memoriesTravel: {
		en: 'This conversation stays on this machine. What you save goes along to whoever answers later, also to an online service.',
		id: 'Percakapan ini tetap di komputer ini. Yang kamu simpan ikut ke siapa pun yang menjawab nanti, juga ke layanan online.'
	},
	hasThisChanged: { en: 'Has this changed?', id: 'Apakah ini sudah berubah?' },
	knownSoFar: { en: 'Known so far:', id: 'Yang diketahui sejauh ini:' },
	fromNowOn: { en: 'From now on:', id: 'Mulai sekarang:' },
	askLater: { en: 'Something to ask you about later:', id: 'Untuk ditanyakan kepadamu nanti:' },
	updateMemory: {
		en: (title: string) => `Update memory: ${title}`,
		id: (title) => `Perbarui ingatan: ${title}`
	},
	saveMemory: {
		en: (title: string) => `Save memory: ${title}`,
		id: (title) => `Simpan ingatan: ${title}`
	},
	keepBothOf: {
		en: (known: string, proposed: string) => `Keep both: ${known} and ${proposed}`,
		id: (known, proposed) => `Simpan keduanya: ${known} dan ${proposed}`
	},
	notNowFor: { en: (title: string) => `Not now: ${title}`, id: (title) => `Nanti saja: ${title}` },
	closeHistory: { en: 'Close conversation history', id: 'Tutup riwayat percakapan' },
	history: { en: 'Conversation history', id: 'Riwayat percakapan' },
	usedOneMemory: {
		en: 'One thing MOONDAY knows was used for this reply',
		id: 'Satu hal yang MOONDAY tahu dipakai untuk jawaban ini'
	},
	usedMemories: {
		en: (count: number) => `${count} things MOONDAY knows were used for this reply`,
		id: (count) => `${count} hal yang MOONDAY tahu dipakai untuk jawaban ini`
	},
	editOrForget: { en: '(edit or forget)', id: '(ubah atau lupakan)' },
	notRelevantTo: {
		en: (title: string) => `Not relevant here: ${title}`,
		id: (title) => `Tidak relevan di sini: ${title}`
	},
	notRelevantHere: { en: 'Not relevant here', id: 'Tidak relevan di sini' },
	starterUnload: { en: 'Unload what is on my mind.', id: 'Aku mau menumpahkan isi pikiranku.' },
	starterPlan: {
		en: 'Help me plan one small next step.',
		id: 'Bantu aku merencanakan satu langkah kecil berikutnya.'
	},
	starterReflect: { en: 'Help me reflect on today.', id: 'Bantu aku merenungkan hari ini.' },
	starterListen: { en: 'I just want you to listen.', id: 'Aku cuma ingin kamu mendengarkan.' },
	sharedVideo: { en: 'I shared a video for context.', id: 'Aku membagikan video sebagai konteks.' },
	sharedImages: {
		en: (count: number) =>
			count === 1 ? 'I shared an image for context.' : `I shared ${count} images for context.`,
		id: (count) =>
			count === 1
				? 'Aku membagikan gambar sebagai konteks.'
				: `Aku membagikan ${count} gambar sebagai konteks.`
	},
	sharedLink: {
		en: 'I shared a link preview for context.',
		id: 'Aku membagikan pratinjau tautan sebagai konteks.'
	},
	clearTitle: { en: 'Delete this conversation?', id: 'Hapus percakapan ini?' },
	clearDescription: {
		en: 'It goes with all its messages, and cannot be brought back. Your saved memories stay.',
		id: 'Percakapan ini hilang bersama semua pesannya dan tidak bisa dikembalikan. Ingatan yang tersimpan tetap ada.'
	},
	clearConfirm: { en: 'Delete', id: 'Hapus' },
	noDictationLocal: {
		en: 'MOONDAY stays on this machine, so it cannot turn speech into text',
		id: 'MOONDAY tetap di mesin ini, jadi tidak bisa mengubah suara menjadi teks'
	},
	noDictationWhileLocal: {
		en: 'A model on your own machine answers you, and recordings would go to an online service. Choose one under Settings → AI service to dictate.',
		id: 'Model di mesinmu sendiri yang menjawab, sedangkan rekaman akan dikirim ke layanan online. Untuk mendikte, pilih layanan online di Pengaturan → Layanan AI.'
	},
	noDictation: { en: 'Dictation is not set up here', id: 'Dikte belum disiapkan di sini' },
	stopDictation: { en: 'Stop voice dictation', id: 'Berhenti mendikte' },
	startDictation: { en: 'Start voice dictation', id: 'Mulai mendikte' },
	voiceUnsupported: { en: 'Dictation is not available', id: 'Dikte tidak tersedia' },
	voiceUnsupportedDetail: {
		en: 'This browser cannot record from the microphone here. Browsers only allow it over https or on the computer MOONDAY runs on.',
		id: 'Browser ini tidak bisa merekam dari mikrofon di sini. Browser hanya mengizinkannya lewat https atau di komputer tempat MOONDAY berjalan.'
	},
	becauseYouMentioned: {
		en: (words: string) => `because you mentioned ${words}`,
		id: (words) => `karena kamu menyebut ${words}`
	},
	becauseItIsClose: {
		en: 'because it is close to what you wrote',
		id: 'karena dekat dengan yang kamu tulis'
	},
	recordingUnsaved: {
		en: 'What you said has not become text yet and would be gone.',
		id: 'Yang kamu ucapkan belum menjadi teks dan akan hilang.'
	},
	tooManyPictures: {
		en: (most: number) => `Up to ${most} pictures go with one message. The others were left out.`,
		id: (most: number) => `Paling banyak ${most} gambar untuk satu pesan. Yang lain tidak ikut.`
	},
	bringBackReplaced: { en: 'Back to the earlier reply', id: 'Kembali ke jawaban sebelumnya' },
	saidElsewhere: {
		en: 'What you said waits in the conversation you said it in.',
		id: 'Kata-katamu menunggu di percakapan tempat kamu mengucapkannya.'
	},
	stillAnswering: {
		en: 'MOONDAY is still answering here. Open it again in a moment.',
		id: 'MOONDAY masih menjawab di sini. Buka lagi sebentar lagi.'
	},
	messageGone: { en: 'That message is not there any more.', id: 'Pesan itu sudah tidak ada.' },
	lookingForLast: { en: 'Looking for where we left off…', id: 'Mencari obrolan terakhir kita…' },
	nobodyAnswers: { en: 'Nobody can answer here yet', id: 'Belum ada yang bisa menjawab di sini' },
	nobodyAnswersNote: {
		en: 'MOONDAY needs an AI service or a model on this machine to talk, and none is set up. Whoever installed MOONDAY finds the steps in its README. Check-ins, the journal, breathing and memories work without one.',
		id: 'Untuk mengobrol, MOONDAY membutuhkan layanan AI atau model di mesin ini, dan belum ada yang disiapkan. Yang memasang MOONDAY bisa menemukan langkahnya di README. Catatan suasana hati, jurnal, latihan napas, dan ingatan tetap berfungsi.'
	},
	checkInInstead: { en: 'Check in instead', id: 'Catat suasana hati saja' },
	attachedNow: {
		en: (images: number, videos: number, hasLink: boolean) => {
			const files = videos
				? 'A video'
				: images === 1
					? 'An image'
					: images
						? `${images} images`
						: '';
			const isOne = !files || (!hasLink && images < 2);
			return `${files && hasLink ? `${files} and a link` : files || 'A link'} ${isOne ? 'goes' : 'go'} with your next message.`;
		},
		id: (images, videos, hasLink) => {
			const files = videos ? 'Video' : images === 1 ? 'Gambar' : images ? `${images} gambar` : '';
			return `${files && hasLink ? `${files} dan tautan` : files || 'Tautan'} ikut dengan pesanmu berikutnya.`;
		}
	},
	askAboutIt: { en: 'What about it? Or just send it…', id: 'Mau tanya apa? Atau kirim saja…' },
	writeAboutConversation: {
		en: 'Write about this in the journal',
		id: 'Menulis tentang ini di jurnal'
	},
	writeInJournal: { en: 'Write in the journal', id: 'Menulis di jurnal' },
	onlyThisReply: {
		en: 'Shared for this reply only — not saved as a memory',
		id: 'Hanya untuk jawaban ini — tidak disimpan sebagai ingatan'
	}
});
