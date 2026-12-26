/**
 * How the rules of the crisis check are written (see `crisis.ts`).
 *
 * Rules are matched against two spellings of a message (see `elongationVariants`), the second with every
 * doubled letter written once. The pattern is prepared the same way, so rules can be written normally.
 */
export type Rule = {
	when: RegExp[];
	/** More that has to be there, anywhere in the same text. */
	and?: RegExp[][];
	/** What excuses it: next to what was found, in the same clause. */
	unless: RegExp[];
	/** What excuses it anywhere in the sentence. */
	unlessAnywhere: RegExp[];
	across: boolean;
};

/** What the rules of one language are about. `ideas` and `threatIdeas` say less than a sentence with a subject. */
export type RulesOf = { language: 'en' | 'id' } & Record<
	'risks' | 'ideas' | 'harm' | 'worries' | 'threats' | 'threatIdeas' | 'medical',
	Rule[]
>;

/** Several ways to say the same thing. */
export const any = (...ways: string[]) => ways.join('|');

/**
 * The rules are written so that one can read them: `~` is the edge of a word, `<3>` stands for up to three words in between, `<>`
 * for one that may be missing, `haha@` is the beginning of a word, and a bracket only groups. In which order the words of a list
 * stand means nothing: it is the one that compresses best, because the same words in the same order take less room.
 */
export const spelledOut = (pattern: string): string =>
	pattern
		.replaceAll('~', '\\b')
		.replaceAll('@', '\\w*')
		.replace(/<(\d?)>/g, (_, most: string) => (most ? `(\\w+ ){0,${most}}` : '(\\w+ )?'))
		.replace(/(?<!\\)\((?!\?)/g, '(?:');

/** "He doesn't hit me every day": what stands in between may have an apostrophe. An excuse reaches no further for that. */
const alsoShortened = (source: string) => source.replaceAll('\\w+ ', "[\\w']+ ");

function compile(source: string): [RegExp, RegExp] {
	// A noose would become a nose, and noses run all the time. `o[f]f` stays as it is, for the same reason.
	return [new RegExp(source), new RegExp(source.replace(/(?<!\\)(?!(?<=n)oose)([a-z])\1/g, '$1'))];
}

/** Matched sentence by sentence, so that a word in one sentence does not excuse another. */
export const rule = (when: string, unless?: string, unlessAnywhere?: string): Rule => ({
	when: compile(alsoShortened(spelledOut(when))),
	unless: unless ? compile(spelledOut(unless)) : [],
	unlessAnywhere: unlessAnywhere ? compile(spelledOut(unlessAnywhere)) : [],
	across: false
});

/** Matched against a few neighbouring sentences, for what only becomes clear from them together. */
export const across = (when: string, unless?: string): Rule => ({
	...rule(when, unless),
	across: true
});

/** Several ideas that have to turn up within a few neighbouring sentences, in any order. */
export const together = ([first, ...rest]: string[], unless?: string): Rule => ({
	...across(first, unless),
	and: rest.map((idea) => compile(alsoShortened(spelledOut(idea))))
});
