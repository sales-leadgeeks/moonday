import { messages } from '../define';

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
	aLink: { en: 'a link', id: 'sebuah tautan' }
});
