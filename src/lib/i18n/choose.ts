import { leaveForGood, mayLeave } from '$lib/auth/leaving';
import { LOCALE_COOKIE, type Locale } from './locale';

/** Remembers the language in this browser and loads the page again in it, unless somebody would lose words by that. */
export async function chooseLanguage(locale: Locale): Promise<boolean> {
	if (!(await mayLeave({ forgets: false }))) return false;
	leaveForGood();
	const secure = location.protocol === 'https:' ? '; secure' : '';
	document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax${secure}`;
	location.reload();
	return true;
}

/** From the next page on, the language of the browser counts again. */
export function forgetLanguage(): void {
	document.cookie = `${LOCALE_COOKIE}=; path=/; max-age=0`;
}
