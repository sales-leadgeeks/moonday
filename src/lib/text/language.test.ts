import { describe, expect, it } from 'vitest';
import { guessLanguage } from './language';

describe('which language a text is in', () => {
	it.each([
		'Tired.',
		'I can’t sleep',
		'Not my best morning, honestly',
		'She smiled at me and I forgot what I wanted to say.',
		'My landlord wants the rent tomorrow!'
	])('knows English: %s', (text) => {
		expect(guessLanguage(text)).toBe('en');
	});

	it.each([
		'Capek.',
		'gak bisa tidur',
		'Jalan-jalan sore bikin kepala agak enteng.',
		'Meeting-nya batal, deadline-nya enggak.',
		'Tadi ngobrol sama Ibu soal masa kecilku.'
	])('knows Indonesian: %s', (text) => {
		expect(guessLanguage(text)).toBe('id');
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
		expect(guessLanguage(text)).toBeNull();
	});
});
