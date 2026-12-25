/**
 * The shared Moonday core (`$lib/server/...`) reads configuration through
 * SvelteKit's `$env/*` virtual modules. Under plain Bun those modules do not
 * exist, so the terminal client maps them onto `process.env` — which is exactly
 * what `$env/dynamic/private` resolves to at runtime inside SvelteKit as well.
 *
 * This shim is loaded only by the CLI entrypoint, before any `$lib` module is
 * imported. Web, tests, and scripts keep their existing behavior.
 */

import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

/** Where MOONDAY is, which is not where somebody typed `moonday` once `bun link` has put it on their PATH. */
const ROOT = fileURLToPath(new URL('../../', import.meta.url));

// The configuration, the database and its migrations are found from there. What was set by hand counts more.
// `--file` still means a file next to whoever typed it (`invokedFrom`).
if (process.cwd() !== ROOT.replace(/\/$/, '')) {
	process.env.MOONDAY_INVOKED_FROM = process.cwd();
	process.chdir(ROOT);
	if (existsSync('.env')) {
		for (const [name, value] of Object.entries(parseEnv(readFileSync('.env', 'utf8')))) {
			process.env[name] ??= value;
		}
	}
}

// Lets shared modules soften startup noise when running as the terminal client.
process.env.MOONDAY_CLI = '1';

// Minimal ambient typing for the Bun runtime plugin API — the project does not
// depend on bun-types, and this is the only Bun-specific surface the CLI uses.
interface BunPluginBuilder {
	module(
		specifier: string,
		factory: () => { exports: Record<string, unknown>; loader: 'object' }
	): void;
}

declare const Bun: {
	plugin(options: { name: string; setup: (build: BunPluginBuilder) => void }): void;
};

Bun.plugin({
	name: 'moonday-sveltekit-env-shim',
	setup(build) {
		const dynamicEnv = process.env as Record<string, string | undefined>;
		build.module('$env/dynamic/private', () => ({
			exports: { env: dynamicEnv },
			loader: 'object'
		}));
		build.module('$env/static/private', () => ({
			exports: dynamicEnv,
			loader: 'object'
		}));
		// `client.ts` reads `building` to skip opening PGlite during `vite build`.
		build.module('$app/environment', () => ({
			exports: { building: false, dev: false, browser: false, version: '' },
			loader: 'object'
		}));
	}
});
