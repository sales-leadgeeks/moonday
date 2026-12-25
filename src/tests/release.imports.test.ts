import { existsSync, readFileSync, statSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * A release is installed without the packages for development. Whatever runs there outside of the built server has to
 * find everything it imports among the others.
 */
const ENTRIES = [
	'src/cli/moonday.ts',
	'src/cli/validate-staging-config.ts',
	'src/lib/server/db/migrate.ts',
	'src/lib/server/db/encrypt-command.ts',
	'src/lib/server/db/backfill-embeddings.ts',
	'src/lib/server/db/report.ts',
	'server.mjs'
];
const packages = JSON.parse(readFileSync('package.json', 'utf8')) as {
	dependencies: Record<string, string>;
};
/** Written by hand in `src/cli/env-shim.ts` for everything outside of the built server. */
const PROVIDED = ['$env/dynamic/private', '$app/environment'];

const IMPORT =
	/(?:^|\n)\s*(?:import|export)\s+(?!type\b)(?:[^'";]*?\sfrom\s+)?'([^']+)'|\bimport\(\s*'([^']+)'\s*\)/g;

function fileOf(specifier: string, from: string): string | null {
	const path = specifier.startsWith('$lib')
		? resolve('src/lib', specifier.slice(5))
		: specifier.startsWith('.')
			? resolve(dirname(from), specifier)
			: null;
	if (!path) return null;
	const found = [path, `${path}.ts`, `${path}.js`, join(path, 'index.ts')].find(
		(candidate) => existsSync(candidate) && statSync(candidate).isFile()
	);
	return found ?? null;
}

/** Every package that is needed, with the way there. */
function packagesNeeded(entry: string): Map<string, string> {
	const needed = new Map<string, string>();
	const seen = new Map<string, string>([[resolve(entry), entry]]);
	for (const [file, way] of seen) {
		const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
		for (const [, still, onUse] of code.matchAll(IMPORT)) {
			const specifier = still ?? onUse;
			if (specifier.startsWith('node:') || builtinModules.includes(specifier)) continue;
			if (PROVIDED.includes(specifier) || specifier.includes('/build/')) continue;
			const next = fileOf(specifier, file);
			if (next) {
				if (!seen.has(next)) seen.set(next, `${way} > ${specifier}`);
				continue;
			}
			const name = specifier.split('/', specifier.startsWith('@') ? 2 : 1).join('/');
			needed.set(name, `${way} > ${specifier}`);
		}
	}
	return needed;
}

describe('what a release runs outside of the built server', () => {
	it.each(ENTRIES)('%s imports nothing that is only there for development', (entry) => {
		const missing = [...packagesNeeded(entry)].filter(([name]) => !(name in packages.dependencies));
		expect(missing).toEqual([]);
	});

	it('is really followed', () => {
		const needed = packagesNeeded('src/cli/moonday.ts');
		expect([...needed.keys()]).toEqual(expect.arrayContaining(['drizzle-orm', 'postgres', 'zod']));
	});
});
