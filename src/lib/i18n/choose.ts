import { LOCALE_COOKIE, type Locale } from './locale';

/** Remembers the language in this browser and loads the page again in it. */
export function chooseLanguage(locale: Locale): void {
	const secure = location.protocol === 'https:' ? '; secure' : '';
	document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax${secure}`;
	location.reload();
}
