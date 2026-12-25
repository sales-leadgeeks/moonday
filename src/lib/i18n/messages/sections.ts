import { messages } from '../define';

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
