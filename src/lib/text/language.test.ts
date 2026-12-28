import { describe, expect, it } from 'vitest';
import { guessLanguage } from './language';
import { EVERYDAY_WORDS } from './words';

/** As the server asks about a message, which may be a word or two. */
const guess = (text: string) => guessLanguage(text, EVERYDAY_WORDS);

describe('which language a text is in', () => {
	it.each([
		'Tired.',
		'I can’t sleep',
		'Not my best morning, honestly',
		'She smiled at me and I forgot what I wanted to say.',
		'My landlord wants the rent tomorrow!'
	])('knows English: %s', (text) => {
		expect(guess(text)).toBe('en');
	});

	it.each([
		'Capek.',
		'gak bisa tidur',
		'Jalan-jalan sore bikin kepala agak enteng.',
		'Meeting-nya batal, deadline-nya enggak.',
		'Tadi ngobrol sama Ibu soal masa kecilku.'
	])('knows Indonesian: %s', (text) => {
		expect(guess(text)).toBe('id');
	});

	it.each([
		'Me siento muy cansada hoy y no quiero ver a nadie.',
		'Ich bin heute so müde und möchte in Ruhe gelassen werden.',
		'Je suis fatiguée, je ne veux voir personne.',
		'Ik ben moe en ik wil naar huis.',
		'Sono stanca, non voglio vedere nessuno.',
		'今日はとても疲れました',
		'👍',
		'',
		'Ravi, Dewi, Tom'
	])('does not pretend to know: %s', (text) => {
		expect(guess(text)).toBeNull();
		expect(guessLanguage(text)).toBeNull();
	});

	it.each([
		['en', 'That sounds heavy. What would help you right now?'],
		['en', 'I am glad you told me. Sleep well.'],
		['id', 'Kedengarannya berat. Apa yang bisa membantumu sekarang?'],
		['id', 'Aku senang kamu cerita. Tidur yang nyenyak, ya.']
	])('needs only the little words for a reply that is read aloud (%s): %s', (language, text) => {
		expect(guessLanguage(text)).toBe(language);
	});
});
