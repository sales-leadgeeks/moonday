import { currentLocale } from './locale';

/**
 * Dates and numbers follow the language of the interface, and the region of the browser when it has one for
 * that language: 24 December in London, December 24 in New York.
 */
function region(): string {
	const locale = currentLocale();
	if (typeof navigator === 'undefined') return locale;
	return navigator.languages?.find((tag) => tag.toLowerCase().split('-')[0] === locale) ?? locale;
}

export const formatDate = (
	date: Date | string | number,
	options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }
): string => new Intl.DateTimeFormat(region(), options).format(new Date(date));

export const formatNumber = (value: number, options?: Intl.NumberFormatOptions): string =>
	new Intl.NumberFormat(region(), options).format(value);

/** For example "Groq or Claude". */
export const formatList = (names: string[], join: 'and' | 'or'): string =>
	new Intl.ListFormat(currentLocale(), {
		type: join === 'or' ? 'disjunction' : 'conjunction'
	}).format(names);
