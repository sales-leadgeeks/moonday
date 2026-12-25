import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { isTestDatabase } from './src/lib/server/db/db-guard.ts';

if (process.env.VITEST) {
	// Tests must not depend on what somebody has in `.env`: not on a setting, not on an AI key, and least of all
	// on their own data. Bun puts the file into the environment, and SvelteKit would read it again.
	const example = readFileSync('.env.example', 'utf8');
	// Also the names that are only mentioned there.
	const mentioned = example.match(/\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/g) ?? [];
	for (const name of [...Object.keys(parseEnv(example)), ...mentioned]) {
		if (name !== 'DATABASE_URL') delete process.env[name];
	}
	// Suites share one database, so they must share one key.
	process.env.ENCRYPTION_KEY = 'abcdefghijklmnopqrstuvwxyz123456';
	// A database that is not made for tests is left alone.
	if (!isTestDatabase(process.env.DATABASE_URL)) process.env.DATABASE_URL = 'pglite:memory';
	// Nor does a test fetch the model for vectors. Those about vectors bring one of their own.
	process.env.ENABLE_VECTOR_SEARCH = 'false';
}

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// The private MVP has one explicit Node deployment target. The runtime
			// binds to loopback by default; hooks.server.ts enforces the same boundary.
			adapter: adapter(),

			// A folder without an `.env`, see above.
			...(process.env.VITEST ? { env: { dir: 'src/tests' } } : {}),

			// AppServices.svelte registers src/service-worker.ts itself, in production
			// builds only, so `vite dev` never runs a worker.
			serviceWorker: { register: false },

			// Only our own files, with a nonce for the few inline scripts. No `eval`, no other hosts: text
			// from a model or a web page that ended up as markup could neither run nor report home.
			csp: {
				mode: 'nonce',
				directives: {
					'default-src': ['none'],
					'script-src': ['self'],
					'style-src': ['self'],
					// Server-rendered `style` attributes, such as staggered animation delays.
					'style-src-attr': ['unsafe-inline'],
					'font-src': ['self'],
					// `data:` for the bundled icon; `blob:` and `data:` for previews of chosen images.
					'img-src': ['self', 'data:', 'blob:'],
					// Speech arrives as a blob; `data:` previews a chosen video.
					'media-src': ['self', 'data:', 'blob:'],
					'connect-src': ['self'],
					'worker-src': ['self'],
					'manifest-src': ['self'],
					'object-src': ['none'],
					'base-uri': ['none'],
					'form-action': ['self'],
					'frame-ancestors': ['none']
				}
			},

			// SvelteKit compares a form's origin with a URL that adapter-node assumes to be `https`, so on
			// `http://localhost` it rejected every form. `hooks.server.ts` checks the origin of every
			// request that is not a page view, against the host it was really sent to.
			csrf: { trustedOrigins: ['*'] },

			typescript: {
				config: (config) => ({
					...config,
					include: [...config.include, '../drizzle.config.ts']
				})
			}
		})
	],
	server: {
		host: '127.0.0.1',
		port: 5180,
		strictPort: true,
		watch: {
			// PGlite writes its data directory continuously; never trigger HMR for it.
			ignored: ['**/.pglite/**']
		}
	},
	optimizeDeps: {
		exclude: ['@electric-sql/pglite', '@electric-sql/pglite-pgvector']
	},
	ssr: {
		external: [
			'@electric-sql/pglite',
			'@electric-sql/pglite-pgvector',
			'drizzle-orm/pglite',
			// connect.ts runs PGlite migrations itself and reads the files via this module.
			'drizzle-orm/migrator'
		]
	},
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					// A busy machine is slow, not wrong.
					testTimeout: 30_000,
					fileParallelism: false,
					maxWorkers: 1,
					// Ends the run when the database cannot be reached, so that skipped
					// suites are not mistaken for a clean one.
					globalSetup: ['./src/tests/helpers/global-setup.ts']
				}
			}
		]
	}
});
