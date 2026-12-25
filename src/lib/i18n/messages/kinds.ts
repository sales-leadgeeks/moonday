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
