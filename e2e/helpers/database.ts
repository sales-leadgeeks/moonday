import { databaseNameFromUrl } from '../../src/lib/server/db/db-guard';

export const OWN_DATABASE_URL = 'pglite:./.pglite/e2e';

/**
 * The database the browser tests write to and empty at the end. Never the one somebody uses: without Node, Bun runs
 * Playwright and has put `.env` into the environment, and the tests once deleted a whole diary that way. Another one is
 * taken only when its name says what it is for, or in CI, where the usual name is a throwaway.
 */
export function e2eDatabaseUrl(environment: NodeJS.ProcessEnv = process.env): string {
	const wanted = environment.DATABASE_URL;
	if (!wanted) return OWN_DATABASE_URL;
	const isForTests = /(^|[_-])(test|e2e)([_-]|$)/.test(databaseNameFromUrl(wanted) ?? '');
	return isForTests || environment.CI === 'true' || environment.CI === '1'
		? wanted
		: OWN_DATABASE_URL;
}
