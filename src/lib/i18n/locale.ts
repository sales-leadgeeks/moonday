/** The languages of the interface. What MOONDAY answers in is a separate setting. */
export const LOCALES = ['en', 'id'] as const;
export type Locale = (typeof LOCALES)[number];

/** Remembers the choice of this browser, so that the server can already write the page in it. */
export const LOCALE_COOKIE = 'moonday_language';

const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale);

/** The user's choice, or else the first language their browser asks for that MOONDAY speaks. */
export function chooseLocale(cookie: string | undefined, acceptLanguage: string | null): Locale {
	if (isLocale(cookie)) return cookie;
	const wanted = (acceptLanguage ?? '')
		.split(',')
		.map((entry) => {
			const [tag, ...options] = entry.trim().toLowerCase().split(';');
			const weight = options.map((option) => /^\s*q=([\d.]+)/.exec(option)?.[1]).find(Boolean);
			// `in` is what older systems call Indonesian.
			return { language: tag.split('-')[0].replace(/^in$/, 'id'), weight: Number(weight ?? 1) };
		})
		.filter(({ weight }) => weight > 0)
		.sort((a, b) => b.weight - a.weight);
	return wanted.map(({ language }) => language).find(isLocale) ?? 'en';
}

let ofRequest: (() => Locale | undefined) | undefined;

/** The server handles requests in different languages at the same time, so it says which one is meant. */
export function setLocaleSource(source: () => Locale | undefined): void {
	ofRequest = source;
}

/**
 * The language of the interface: in the browser that of the page, on the server that of the request. It does
 * not change while a page is open; choosing another one loads the page again.
 */
export function currentLocale(): Locale {
	if (typeof document === 'undefined') return ofRequest?.() ?? 'en';
	const { lang } = document.documentElement;
	return isLocale(lang) ? lang : 'en';
}
