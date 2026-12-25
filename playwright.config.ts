import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defineConfig, devices } from '@playwright/test';
import { e2eDatabaseUrl, OWN_DATABASE_URL } from './e2e/helpers/database';
import { LOCAL_ONLY_BASE_URL, OLLAMA_PORT } from './e2e/helpers/local-only-server';
import { OWNER_PASSWORD, SIGN_IN_BASE_URL } from './e2e/helpers/sign-in-server';

// Not the port of `bun run dev`: the tests start a server of their own, and must never meet a running one.
const playwrightPort = process.env.PLAYWRIGHT_PORT || '5181';
const playwrightBaseUrl = `http://127.0.0.1:${playwrightPort}`;
/** Two browsers on one database would find each other's memories and settings. */
const mobilePort = String(Number(playwrightPort) + 60);
const mobileBaseUrl = `http://127.0.0.1:${mobilePort}`;
const mobileDatabase = `.pglite/e2e-mobile-${mobilePort}`;

const signInDatabase = `.pglite/e2e-sign-in-${new URL(SIGN_IN_BASE_URL).port}`;

const localOnlyDatabase = `.pglite/e2e-local-only-${new URL(LOCAL_ONLY_BASE_URL).port}`;

/** Ours to empty, unless another one was named. */
const ownDatabase =
	e2eDatabaseUrl() === OWN_DATABASE_URL ? OWN_DATABASE_URL.replace('pglite:./', '') : null;

const DELETES_DATA = /privacy\.spec\.ts$/;

/** What somebody has in `.env` must not change what is tested. Each server says what it needs. */
const UNSET = Object.fromEntries(
	Object.keys(parseEnv(readFileSync('.env.example', 'utf8')))
		.filter((name) => !['ENCRYPTION_KEY', 'HOST'].includes(name))
		.map((name) => [name, ''])
		// No test fetches the model that finds memories by meaning: it is large, and somebody else's machine.
		.concat([
			['ENABLE_VECTOR_SEARCH', 'false'],
			// Not even what `.env` says about keys and addresses, which counts more otherwise.
			['MOONDAY_ENV_WINS', 'true']
		])
);

/**
 * Playwright configuration for MOONDAY E2E and Visual Regression Testing.
 */
export default defineConfig({
	testDir: './e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: [['list'], ['html', { open: 'never' }]],
	use: {
		baseURL: playwrightBaseUrl,
		trace: 'on-first-retry',
		screenshot: 'only-on-failure',
		actionTimeout: 10000,
		// A worker would answer requests before `page.route` sees them; the offline specs opt in.
		serviceWorkers: 'block',
		// For machines whose preinstalled Chromium is not the build this Playwright pins.
		launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined },
		// `reducedMotion` is only honoured inside `contextOptions`; a top-level
		// `use.reducedMotion` is silently ignored. Freezes the moon's rAF loop.
		contextOptions: { reducedMotion: 'reduce' }
	},
	expect: {
		toHaveScreenshot: {
			// The UI is full-dark and low-contrast, so the default per-pixel
			// threshold (0.2) hides even whole-page regressions. Keep both tight.
			threshold: 0.1,
			maxDiffPixelRatio: 0.01,
			animations: 'disabled'
		}
	},
	projects: [
		{
			name: 'chromium',
			testIgnore: DELETES_DATA,
			use: { ...devices['Desktop Chrome'] }
		},
		{
			name: 'mobile-chrome',
			testIgnore: DELETES_DATA,
			use: { ...devices['Pixel 5'], baseURL: mobileBaseUrl }
		},
		{
			// They share the server of the first project, so they wait until it is done.
			name: 'deletion',
			testMatch: DELETES_DATA,
			dependencies: ['chromium'],
			use: { ...devices['Desktop Chrome'] }
		}
	],
	webServer: [
		{
			// The built server, so specs exercise what is shipped. `bun run test:e2e` builds it first.
			command: ownDatabase
				? `rm -rf ${ownDatabase} ${ownDatabase}.lock && bun run start`
				: 'bun run start',
			url: playwrightBaseUrl,
			reuseExistingServer: false,
			env: {
				...UNSET,
				DATABASE_URL: e2eDatabaseUrl(),
				PORT: playwrightPort,
				// Scripted replies: specs that reach the real chat path need no key and no network.
				MOONDAY_FAKE_AI: '1'
			},
			timeout: 120000
		},
		{
			command: `rm -rf ${mobileDatabase} ${mobileDatabase}.lock && bun run start`,
			url: mobileBaseUrl,
			reuseExistingServer: false,
			env: {
				...UNSET,
				DATABASE_URL: `pglite:./${mobileDatabase}`,
				PORT: mobilePort,
				MOONDAY_FAKE_AI: '1'
			},
			timeout: 120000
		},
		{
			// A second installation that asks people to sign in, always from scratch.
			command: `rm -rf ${signInDatabase} ${signInDatabase}.lock && echo "$OWNER_PASSWORD" | bun run account password owner && bun run start`,
			url: `${SIGN_IN_BASE_URL}/api/health/live`,
			reuseExistingServer: false,
			env: {
				...UNSET,
				DATABASE_URL: `pglite:./${signInDatabase}`,
				PORT: new URL(SIGN_IN_BASE_URL).port,
				OWNER_PASSWORD,
				MOONDAY_REQUIRE_LOGIN: 'true',
				MOONDAY_FAKE_AI: '1'
			},
			timeout: 120000
		},
		{
			command: `bun e2e/helpers/ollama.ts ${OLLAMA_PORT}`,
			url: `http://127.0.0.1:${OLLAMA_PORT}/api/tags`,
			reuseExistingServer: false,
			timeout: 30000
		},
		{
			// A third one that keeps everything here. Its replies are not scripted inside MOONDAY: they come over
			// HTTP from the stand-in for Ollama above.
			command: `rm -rf ${localOnlyDatabase} ${localOnlyDatabase}.lock && bun run start`,
			url: `${LOCAL_ONLY_BASE_URL}/api/health/live`,
			reuseExistingServer: false,
			env: {
				...UNSET,
				DATABASE_URL: `pglite:./${localOnlyDatabase}`,
				PORT: new URL(LOCAL_ONLY_BASE_URL).port,
				MOONDAY_LOCAL_ONLY: 'true',
				MOONDAY_FAKE_AI: '',
				OLLAMA_BASE_URL: `http://127.0.0.1:${OLLAMA_PORT}`,
				OLLAMA_MODEL: 'moon-local',
				NO_PROXY: '127.0.0.1',
				no_proxy: '127.0.0.1'
			},
			timeout: 120000
		}
	]
});
