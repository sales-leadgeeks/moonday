/**
 * What this browser remembers between visits. Storage may be switched off, or full; then every page works all the same,
 * and only this visit knows.
 */
const attempt = <T>(use: () => T, otherwise: T): T => {
	try {
		return use();
	} catch {
		return otherwise;
	}
};

export const deviceStorage = {
	get: (key: string): string | null => attempt(() => localStorage.getItem(key), null),
	set: (key: string, value: string): void =>
		attempt(() => localStorage.setItem(key, value), undefined),
	remove: (key: string): void => attempt(() => localStorage.removeItem(key), undefined),
	/** Everything, also what lasts only as long as the tab. */
	clear(): void {
		attempt(() => localStorage.clear(), undefined);
		attempt(() => sessionStorage.clear(), undefined);
	}
};
