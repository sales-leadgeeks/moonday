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
export const any = (...ways: string[]) => ways.join('/');

/**
 * The rules are written so that one can read them: `~` is the edge of a word, and `/` stands between two ways to say something
 * that both begin and end with one. `_` is any word, `<3>` up to three of them in between, `<>` one that may be missing, `haha@`
 * the beginning of a word, and a bracket only groups. `%` is a gap of up to 60 letters between two words, `%%` one of 120. In which order the words of a list stand means nothing: it is the one that
 * compresses best, because the same words in the same order take less room.
 */
export const spelledOut = (pattern: string): string =>
	pattern
		.replaceAll('%%', '~.{0,120}~')
		.replaceAll('%', '~.{0,60}~')
		.replaceAll('/', '~|~')
		.replaceAll('_', '\\w+')
		.replaceAll('~', '\\b')
		.replaceAll('@', '\\w*')
		.replace(/(?<!\\)\((?!\?)/g, '(?:')
		.replaceAll('<>', '(?:\\w+ )?')
		// These brackets do capture, and nobody asks what. Without that a browser writes the repetition and all that follows it out
		// several times over, and needs half as long again to prepare the rules.
		.replace(/<(\d)>/g, '(\\w+ ){0,$1}');

/** A pattern of its own in the same notation, for what `crisis.ts` and `as-meant.ts` look for around the rules. */
export const written = (pattern: string, flags?: string): RegExp =>
	new RegExp(spelledOut(pattern), flags);

/**
 * A rule and what excuses it begin and end at the edge of a word, so none of them has to say so. An apostrophe may be missing
 * ("dont"), except next to `_`: "somebody's husband" is not "his husband".
 */
const whole = (pattern: string): string =>
	spelledOut(`~${pattern.replace(/(?<![_?])'(?![_?\]])/g, "'?")}~`);

/** "He doesn't hit me every day": what stands in between may have an apostrophe. An excuse reaches no further for that. */
const alsoShortened = (source: string) => source.replaceAll('\\w+ ', "[\\w']+ ");

function compile(source: string): [RegExp, RegExp] {
	// A noose would become a nose, and noses run all the time. `o[f]f` stays as it is, for the same reason.
	return [new RegExp(source), new RegExp(source.replace(/(?<!\\)(?!(?<=n)oose)([a-z])\1/g, '$1'))];
}

/**
 * With single letters whoever feels something "fel", "of" is an "off" and "to be" is a "bee". As long as a sentence can be read the
 * way it is written, these excuse nothing but themselves. The third is for what can only be read with single letters.
 */
const compileExcuse = (source: string): RegExp[] => {
	const [asWritten, single] = compile(source);
	const careful = source.replace(
		/(?<=\\b|[(|:!= ])(?:off|fell|bees?|soon|good|drooping|career|noose)(?![a-z])|(?<!\\)([a-z])\1/g,
		(found, letter?: string) => letter ?? found
	);
	return [asWritten, new RegExp(careful), single];
};

/** Matched sentence by sentence, so that a word in one sentence does not excuse another. */
export const rule = (when: string, unless?: string, unlessAnywhere?: string): Rule => ({
	when: compile(alsoShortened(whole(when))),
	unless: unless ? compileExcuse(whole(unless)) : [],
	unlessAnywhere: unlessAnywhere ? compileExcuse(whole(unlessAnywhere)) : [],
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
	and: rest.map((idea) => compile(alsoShortened(whole(idea))))
});
