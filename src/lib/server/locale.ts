import { AsyncLocalStorage } from 'node:async_hooks';
import { setLocaleSource, type Locale } from '../i18n/locale';

const ofRequest = new AsyncLocalStorage<Locale>();
setLocaleSource(() => ofRequest.getStore());

/** Everything that `handle` does, and what it starts, speaks this language. */
export const inLocale = <Result>(locale: Locale, handle: () => Result): Result =>
	ofRequest.run(locale, handle);
