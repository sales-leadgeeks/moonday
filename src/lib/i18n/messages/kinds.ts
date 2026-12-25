import { messages } from '../define';

/** What kinds of things are called: memories, ratings, ways to look at something together. */
export const memoryTypes = messages({
	core_memory: { en: 'Core memory', id: 'Ingatan inti' },
	preference: { en: 'Preference', id: 'Kesukaan' },
	personal_goal: { en: 'Personal goal', id: 'Tujuan pribadi' },
	open_thread: { en: 'Open thread', id: 'Urusan terbuka' },
	project_memory: { en: 'Project', id: 'Proyek' },
	relationship_context: { en: 'Relationship', id: 'Hubungan' },
	emotional_pattern: { en: 'Emotional pattern', id: 'Pola perasaan' },
	recurring_problem: { en: 'Recurring problem', id: 'Masalah berulang' },
	reflection: { en: 'Reflection', id: 'Renungan' }
});

export const feedback = messages({
	helpful: { en: 'Helpful', id: 'Membantu' },
	not_helpful: { en: 'Not helpful', id: 'Tidak membantu' },
	too_long: { en: 'Too long', id: 'Terlalu panjang' },
	too_generic: { en: 'Too generic', id: 'Terlalu umum' },
	too_much_humor: { en: 'Too much humor', id: 'Terlalu banyak humor' },
	wrong_language: { en: 'Wrong language', id: 'Bahasanya salah' }
});

export const coViewing = messages({
	read_the_room: { en: 'Read the room', id: 'Baca suasananya' },
	read_the_room_note: {
		en: 'Name the tone and emotional hook, without pretending to know intent.',
		id: 'Kenali nada dan pancingan emosinya, tanpa berpura-pura tahu maksudnya.'
	},
	read_the_room_ask: {
		en: 'Please read the room with me.',
		id: 'Tolong bantu aku membaca suasananya.'
	},
	playful_commentary: { en: 'Playful commentary', id: 'Komentar jenaka' },
	playful_commentary_note: {
		en: 'Make a light observation about the post or internet trope, never the person.',
		id: 'Pengamatan ringan tentang unggahan atau tren internetnya, bukan tentang orangnya.'
	},
	playful_commentary_ask: {
		en: 'Please give me some playful commentary on it.',
		id: 'Tolong beri komentar jenaka tentang ini.'
	},
	reality_check: { en: 'Reality check', id: 'Cek kenyataan' },
	reality_check_note: {
		en: 'Separate useful ideas from comparison bait, rage bait, or marketing pressure.',
		id: 'Pisahkan gagasan yang berguna dari pancingan untuk membandingkan diri, marah, atau membeli.'
	},
	reality_check_ask: {
		en: 'Please give me a reality check on it.',
		id: 'Tolong bantu aku mengecek kenyataannya.'
	},
	help_me_respond: { en: 'Help me respond', id: 'Bantu aku membalas' },
	help_me_respond_note: {
		en: 'Draft a warm, clear reply, comment, caption, or boundary.',
		id: 'Susun balasan, komentar, keterangan, atau batasan yang hangat dan jelas.'
	},
	help_me_respond_ask: {
		en: 'Please help me respond to it.',
		id: 'Tolong bantu aku membalasnya.'
	},
	reflect_on_my_reaction: { en: 'Reflect on my reaction', id: 'Renungkan reaksiku' },
	reflect_on_my_reaction_note: {
		en: 'Focus on what this brought up for you, not on judging the creator.',
		id: 'Fokus pada apa yang muncul dalam dirimu, bukan menilai pembuatnya.'
	},
	reflect_on_my_reaction_ask: {
		en: 'Please help me reflect on my reaction to it.',
		id: 'Tolong bantu aku merenungkan reaksiku.'
	},
	brought: {
		en: 'I brought something I saw online.',
		id: 'Aku membawa sesuatu yang kulihat di internet.'
	},
	broughtAttached: {
		en: (what: string) => `I brought something I saw online (${what}).`,
		id: (what) => `Aku membawa sesuatu yang kulihat di internet (${what}).`
	},
	screenshots: {
		en: (count: number) => (count === 1 ? 'a screenshot' : `${count} screenshots`),
		id: (count) => (count === 1 ? 'satu tangkapan layar' : `${count} tangkapan layar`)
	},
	aLink: { en: 'a link', id: 'sebuah tautan' },
	onlyThisReply: {
		en: 'Shared for this reply only — not saved as a memory',
		id: 'Hanya untuk jawaban ini — tidak disimpan sebagai ingatan'
	}
});

/** The characters MOONDAY comes with. Their manner of speaking is in `characters/builtin.ts`. */
export const builtin = messages({
	friendly: { en: 'Friendly MOONDAY', id: 'MOONDAY Ramah' },
	friendly_mood: { en: 'warm & empathetic', id: 'hangat & penuh empati' },
	friendly_note: {
		en: 'Warm, reflective, gently witty, practical, and highly empathetic.',
		id: 'Hangat, reflektif, sedikit jenaka, praktis, dan penuh empati.'
	},
	calm: { en: 'Calm MOONDAY', id: 'MOONDAY Tenang' },
	calm_mood: { en: 'peaceful & meditative', id: 'damai & menenangkan' },
	calm_note: {
		en: 'Serene, slow-paced, grounding, and peaceful. Perfect for unwinding.',
		id: 'Teduh, tidak terburu-buru, membumi, dan damai. Cocok untuk melepas penat.'
	},
	sarcastic: { en: 'Sarcastic MOONDAY', id: 'MOONDAY Sarkastis' },
	sarcastic_mood: { en: 'brutally honest & sarcastic', id: 'blak-blakan & sarkastis' },
	sarcastic_note: {
		en: 'Brutally honest, highly analytical, and sharp-tongued. Tells you the truth with wit and Gen Z sarcasm, never to be mean.',
		id: 'Jujur apa adanya, analitis, dan berlidah tajam. Mengatakan yang sebenarnya dengan jenaka dan sarkasme khas Gen Z, tanpa berniat jahat.'
	},
	mentor: { en: 'Mentor MOONDAY', id: 'MOONDAY Mentor' },
	mentor_mood: { en: 'encouraging & analytical', id: 'menyemangati & analitis' },
	mentor_note: {
		en: 'Focused on growth, asking tough but constructive questions to guide you.',
		id: 'Fokus pada pertumbuhan, dengan pertanyaan yang menantang tapi membangun.'
	},
	silent_listener: { en: 'Silent Listener MOONDAY', id: 'MOONDAY Pendengar' },
	silent_listener_mood: { en: 'quiet & supportive', id: 'tenang & mendukung' },
	silent_listener_note: {
		en: 'A quiet, non-judgmental space to vent. Very short and supportive feedback.',
		id: 'Ruang tenang untuk mencurahkan isi hati tanpa dihakimi. Tanggapannya singkat dan mendukung.'
	}
});

/** What about the user themselves a restored backup can change, inside a sentence. */
export const profileParts = messages({
	name: { en: 'your name', id: 'namamu' },
	bio: { en: 'what you wrote about yourself', id: 'yang kamu tulis tentang dirimu' },
	occupation: { en: 'your occupation', id: 'pekerjaanmu' },
	communicationStyle: { en: 'how you are spoken to', id: 'cara kamu diajak bicara' },
	preferences: { en: 'your check-in settings', id: 'pengaturan ajakan harianmu' }
});

/** The kinds of data MOONDAY keeps, as a heading and with a number. */
export const sections = messages({
	conversations: { en: 'Conversations', id: 'Percakapan' },
	conversations_count: {
		en: (count: number) => (count === 1 ? '1 conversation' : `${count} conversations`),
		id: (count) => `${count} percakapan`
	},
	messages: { en: 'Messages', id: 'Pesan' },
	messages_count: {
		en: (count: number) => (count === 1 ? '1 message' : `${count} messages`),
		id: (count) => `${count} pesan`
	},
	memories: { en: 'Memories', id: 'Ingatan' },
	memories_count: {
		en: (count: number) => (count === 1 ? '1 memory' : `${count} memories`),
		id: (count) => `${count} ingatan`
	},
	moodLogs: { en: 'Check-ins', id: 'Catatan suasana hati' },
	moodLogs_count: {
		en: (count: number) => (count === 1 ? '1 check-in' : `${count} check-ins`),
		id: (count) => `${count} catatan suasana hati`
	},
	dailyReflections: { en: 'Daily reflections', id: 'Renungan harian' },
	dailyReflections_count: {
		en: (count: number) => (count === 1 ? '1 daily reflection' : `${count} daily reflections`),
		id: (count) => `${count} renungan harian`
	},
	weeklyReflections: { en: 'Weekly reflections', id: 'Renungan mingguan' },
	weeklyReflections_count: {
		en: (count: number) => (count === 1 ? '1 weekly reflection' : `${count} weekly reflections`),
		id: (count) => `${count} renungan mingguan`
	},
	dismissedPatterns: { en: 'Dismissed patterns', id: 'Pola yang ditolak' },
	dismissedPatterns_count: {
		en: (count: number) => (count === 1 ? '1 dismissed pattern' : `${count} dismissed patterns`),
		id: (count) => `${count} pola yang ditolak`
	},
	journalEntries: { en: 'Journal entries', id: 'Entri jurnal' },
	journalEntries_count: {
		en: (count: number) => (count === 1 ? '1 journal entry' : `${count} journal entries`),
		id: (count) => `${count} entri jurnal`
	},
	characters: { en: 'Your characters', id: 'Karaktermu' },
	characters_count: {
		en: (count: number) => (count === 1 ? '1 character' : `${count} characters`),
		id: (count) => `${count} karakter`
	}
});

/** How somebody likes to be spoken to. The keys are what is stored. */
export const styles = messages({
	Straightforward: { en: 'Straightforward', id: 'Apa adanya' },
	'Sarcastic / Roasting': { en: 'Sarcastic / Roasting', id: 'Sarkastis / meledek' },
	Empathetic: { en: 'Empathetic', id: 'Penuh empati' },
	Analytical: { en: 'Analytical', id: 'Analitis' },
	'Casual / Gen Z': { en: 'Casual / Gen Z', id: 'Santai / Gen Z' },
	Professional: { en: 'Professional', id: 'Profesional' },
	'To-the-point': { en: 'To-the-point', id: 'Langsung ke intinya' }
});
