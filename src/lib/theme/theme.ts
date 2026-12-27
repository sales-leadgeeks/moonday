import type { ThemePreference } from '$lib/settings/persistence';

export type ResolvedTheme = 'dark' | 'light';

export function resolveTheme(pref: ThemePreference, systemPrefersLight: boolean): ResolvedTheme {
	if (pref === 'light') return 'light';
	if (pref === 'system') return systemPrefersLight ? 'light' : 'dark';
	return 'dark';
}

/** The background of the page; the first ones are in `app.html`. */
const BAR: Record<ResolvedTheme, string> = { dark: '#061716', light: '#f3f7f6' };

export function applyTheme(doc: Document, resolved: ResolvedTheme): void {
	doc.documentElement.dataset.theme = resolved;
	// The bar around the page, on phones and in the installed app.
	const bar = doc.querySelector<HTMLMetaElement>('meta[name=theme-color]');
	if (bar) bar.content = BAR[resolved];
}
