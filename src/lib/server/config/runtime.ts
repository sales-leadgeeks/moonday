import { env } from '$env/dynamic/private';
import { overruledByShell, placesInEnvFile } from './env-file';
import type { ConfigSource } from './types';

const processEnvironment = (): ConfigSource => (typeof process === 'undefined' ? {} : process.env);

let places: Record<string, string> | undefined;
/** Read once, like everything else in `.env`. Tests read nothing from it. */
const placesInFile = () =>
	(places ??= processEnvironment().VITEST
		? {}
		: placesInEnvFile(process.cwd(), processEnvironment()));

/**
 * SvelteKit's one configuration adapter.
 *
 * The parser in `config/index.ts` is framework-neutral. This module is the
 * only shared-server boundary that knows how SvelteKit exposes runtime
 * environment values; the CLI's small Bun shim satisfies this import when it
 * runs outside SvelteKit.
 */
export function getRuntimeEnvironment(): ConfigSource {
	return { ...processEnvironment(), ...env, ...placesInFile() };
}

/** One value, without copying the whole environment; for code that runs once per database value. */
export function getRuntimeVariable(name: string): string | undefined {
	return placesInFile()[name] ?? env[name] ?? processEnvironment()[name];
}

/** Keys and addresses that the shell has as well, with something else in them. What `.env` says counts. */
export function overruledByEnvFile(): string[] {
	const environment = processEnvironment();
	return Object.entries(placesInFile())
		.filter(([name, value]) => environment[name] && environment[name] !== value)
		.map(([name]) => name);
}

let fromShell: string[] | undefined;
/** The database and the key, where the shell has something else than `.env`. What the shell says counts. */
export const decidedByShell = (): string[] =>
	(fromShell ??= processEnvironment().VITEST
		? []
		: overruledByShell(process.cwd(), processEnvironment()));
