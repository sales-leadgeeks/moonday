import { reader } from './define';
import { characters } from './messages/characters';

export const CHARACTER_MESSAGES = { characters };

/** The texts for choosing and making a character: `characterTexts.characters.warmth`. */
export const characterTexts = reader(CHARACTER_MESSAGES);
