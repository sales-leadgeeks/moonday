import { defineConfig, devices } from '@playwright/test';

const playwrightPort = process.env.PLAYWRIGHT_PORT || '5180';
const playwrightBaseUrl = `http://127.0.0.1:${playwrightPort}`;

const DELETES_DATA = /privacy\.spec\.ts$/;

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
			use: { ...devices['Pixel 5'] }
		},
		{
			// All specs share one server, so the ones that delete everything wait for the others.
			name: 'deletion',
			testMatch: DELETES_DATA,
			dependencies: ['chromium', 'mobile-chrome'],
			use: { ...devices['Desktop Chrome'] }
		}
	],
	webServer: {
		// The built server, so specs exercise what is shipped. `bun run test:e2e` builds it first.
		command: 'bun run start',
		url: playwrightBaseUrl,
		// Local runs default to their own PGlite directory so e2e never touches .pglite/dev;
		// CI passes its Postgres URL through the environment. With reuseExistingServer, a dev
		// server already running on the port is reused with whatever database it opened.
		reuseExistingServer: !process.env.CI,
		env: {
			DATABASE_URL: process.env.DATABASE_URL ?? 'pglite:./.pglite/e2e',
			PORT: playwrightPort,
			// Scripted replies: specs that reach the real chat path need no key and no network.
			MOONDAY_FAKE_AI: '1'
		},
		timeout: 120000
	}
});
