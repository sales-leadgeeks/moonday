import type { ThemePreference } from '$lib/settings/persistence';

export type ResolvedTheme = 'dark' | 'light';

export function resolveTheme(pref: ThemePreference, systemPrefersLight: boolean): ResolvedTheme {
	if (pref === 'light') return 'light';
	if (pref === 'system') return systemPrefersLight ? 'light' : 'dark';
	return 'dark';
}

export function applyTheme(doc: Document, resolved: ResolvedTheme): void {
	doc.documentElement.dataset.theme = resolved;
}
