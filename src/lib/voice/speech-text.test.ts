import { describe, expect, it } from 'vitest';
import { intoPieces, speakable, spokenLanguage } from './speech-text';

describe('what is said of a reply', () => {
	it('leaves out what is only there for the eye', () => {
		expect(
			speakable(
				'## A *small* step\n\n- Call [Mira](https://example.com) 🌙\n- See https://example.com/long\n\n```js\nlet x = 1;\n```\nThen rest.'
			)
		).toBe('A small step\n\nCall Mira\nSee\n\nThen rest.');
		expect(speakable('🌙✨')).toBe('');
	});

	it('cuts between sentences and loses no word', () => {
		const text = `${'A first sentence that goes on for a while. '.repeat(9)}${'word '.repeat(100)}`;
		const pieces = intoPieces(text);
		expect(pieces.every(({ length }) => length <= 280)).toBe(true);
		expect(pieces.join(' ').split(/\s+/)).toEqual(text.trim().split(/\s+/));
		expect(pieces[0]).toMatch(/while\.$/);
	});

	it('goes by the words first, then by what the user chose, then by the interface', () => {
		expect(spokenLanguage('Aku di sini.', 'en', 'en')).toBe('id-ID');
		expect(spokenLanguage('Hmm.', 'id', 'en')).toBe('id-ID');
		expect(spokenLanguage('Hmm.', 'auto', 'id')).toBe('id-ID');
		expect(spokenLanguage('Hmm.', 'auto', 'en')).toBe('en-US');
	});
});
