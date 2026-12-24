import { currentLocale, LOCALES, type Locale } from './locale';

type Text = string | ((...values: never[]) => string);
/** A text in English is any string to a translator, not that very one. */
type Loosened<T> = T extends string ? string : T;

/**
 * Texts of one part of the interface, each with all its languages next to each other. A missing language, or
 * one that takes other values, is a type error.
 */
export function messages<const T extends Record<string, Text>>(entries: {
	[Key in keyof T]: { en: T[Key] } & Record<Exclude<Locale, 'en'>, NoInfer<Loosened<T[Key]>>>;
}): { [Key in keyof T]: Record<Locale, Loosened<T[Key]>> } {
	return entries as never;
}

type Section = Record<string, Record<Locale, unknown>>;
/** Texts as they read in one language. */
type Reading<Sections extends Record<string, Section>> = {
	readonly [Name in keyof Sections]: {
		readonly [Key in keyof Sections[Name]]: Sections[Name][Key]['en'];
	};
};

/**
 * The texts in the language of whoever reads them. On the server the language belongs to the request, so a
 * text must be read while one is handled and never into a constant of a module.
 */
export function reader<Sections extends Record<string, Section>>(
	sections: Sections
): Reading<Sections> {
	const names = Object.keys(sections);
	const inLanguage = Object.fromEntries(
		LOCALES.map((locale) => [
			locale,
			Object.fromEntries(
				names.map((name) => [
					name,
					Object.fromEntries(
						Object.entries(sections[name]).map(([key, texts]) => [key, texts[locale]])
					)
				])
			)
		])
	);
	return Object.defineProperties(
		{},
		Object.fromEntries(
			names.map((name) => [
				name,
				{ enumerable: true, get: () => inLanguage[currentLocale()][name] }
			])
		)
	) as Reading<Sections>;
}
