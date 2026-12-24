/** Each from 1 (hardly) to 10 (very much). */
export const TRAITS = [
	'warmth',
	'humor',
	'sarcasm',
	'honesty',
	'formality',
	'moralDirectness'
] as const;
export type Trait = (typeof TRAITS)[number];
export type Traits = Record<Trait, number>;

/** How a character sounds. It never changes what MOONDAY is, or what it refuses. */
export type CharacterStyle = {
	name: string;
	description: string;
	traits: Traits;
	/** Free words about tone and manner. */
	guide: string;
};

export type Character = CharacterStyle & {
	/** The key of a built-in character, or the ID of one the user made. */
	id: string;
	/** The built-in character whose face the moon wears. */
	look: string;
	isCustom: boolean;
	/** Two or three words for the card; only built-in ones have them. */
	mood?: string;
};

export const CHARACTER_LIMITS = { name: 60, description: 300, guide: 2000, perUser: 20 } as const;
