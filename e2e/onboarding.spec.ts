import { expect, test, type Page } from '@playwright/test';
import { mockSettingsApi, seedSettings } from './helpers/settings-seed';

// No snapshots here: this spec checks behaviour of the welcome tour only.

async function storedOnboardingCompleted(page: Page) {
	return page.evaluate(() => {
		const raw = localStorage.getItem('moonday_settings');
		return raw ? JSON.parse(raw).onboardingCompleted : undefined;
	});
}

function tour(page: Page) {
	return page.getByRole('dialog');
}

test.describe('welcome tour', () => {
	test.beforeEach(async ({ page }) => {
		await page.route('**/api/daily-continuity', (route) =>
			route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
		);
	});

	test('walks the steps once and stays closed after a reload', async ({ page }) => {
		await mockSettingsApi(page, {});
		await seedSettings(page, { onboardingCompleted: false });
		await page.goto('/');

		const dialog = tour(page);
		await expect(dialog).toBeVisible({ timeout: 15_000 });
		await expect(dialog).toHaveAccessibleName('MOONDAY is a personal emotional navigator');
		await expect(dialog.getByText('It is not therapy and it does not diagnose')).toBeVisible();

		await dialog.getByRole('button', { name: 'Next' }).click();
		await expect(dialog).toHaveAccessibleName('Who reads what you write');
		await expect(dialog.getByText(/an AI service on the internet/)).toBeVisible();
		await expect(dialog.getByRole('link', { name: 'Open the privacy page' })).toBeVisible();

		await dialog.getByRole('button', { name: 'Next' }).click();
		await expect(dialog).toHaveAccessibleName('Memory works by suggestion');
		await expect(dialog.getByRole('link', { name: 'Open the Memories page' })).toBeVisible();

		await dialog.getByRole('button', { name: 'Next' }).click();
		await expect(dialog).toHaveAccessibleName('Set up');
		await expect(dialog.getByLabel('Local emergency number (optional)')).toBeVisible();
		await expect(dialog.getByRole('group', { name: 'Mood' })).toBeVisible();

		await dialog.getByRole('button', { name: 'Finish' }).click();
		await expect(dialog).toBeHidden();
		expect(await storedOnboardingCompleted(page)).toBe(true);

		await page.reload();
		await page.waitForLoadState('networkidle');
		await expect(page.locator('main')).toBeVisible();
		await expect(tour(page)).toHaveCount(0);

		// Settings can bring it back.
		await page.goto('/settings');
		await page.waitForLoadState('networkidle');
		const reopen = page.getByRole('button', { name: 'Show the welcome tour again' });
		if (!(await reopen.isVisible())) {
			await page.getByText('Your data', { exact: true }).click();
		}
		await reopen.click();
		await expect(tour(page)).toBeVisible();
		await expect(tour(page)).toHaveAccessibleName('MOONDAY is a personal emotional navigator');
	});

	test('makes room for the page it links to, and goes on afterwards', async ({ page }) => {
		await mockSettingsApi(page, {});
		await seedSettings(page, { onboardingCompleted: false });
		await page.goto('/');
		await tour(page).getByRole('button', { name: 'Next' }).click({ timeout: 15_000 });
		await tour(page).getByRole('link', { name: 'Open the privacy page' }).click();
		await expect(page.getByRole('heading', { name: 'Privacy and your data' })).toBeVisible();
		await expect(tour(page)).toHaveCount(0);
		expect(await storedOnboardingCompleted(page)).toBe(false);
		await page.goBack();
		await expect(tour(page)).toHaveAccessibleName('Who reads what you write');
	});

	test('focuses Next, traps focus, and Escape closes and persists', async ({ page }) => {
		await mockSettingsApi(page, {});
		await seedSettings(page, { onboardingCompleted: false });
		await page.goto('/');

		const dialog = tour(page);
		await expect(dialog).toBeVisible({ timeout: 15_000 });
		const nextButton = dialog.getByRole('button', { name: 'Next' });
		const skipButton = dialog.getByRole('button', { name: 'Skip for now' });
		await expect(nextButton).toBeFocused();

		// All the way around, both ways. The browser may stop at its own controls in between, but the page
		// behind is never reached.
		const isBehind = () =>
			page.evaluate(() => {
				const { activeElement } = document;
				return activeElement !== document.body && !activeElement?.closest('dialog');
			});
		await page.keyboard.press('Tab');
		await expect(skipButton).toBeFocused();
		for (const key of ['Tab', 'Shift+Tab']) {
			const seen = new Set<string>();
			for (let step = 0; step < 6; step++) {
				await page.keyboard.press(key);
				expect(await isBehind()).toBe(false);
				seen.add((await page.evaluate(() => document.activeElement?.textContent)) ?? '');
			}
			expect([...seen]).toEqual(expect.arrayContaining(['Next', 'Skip for now']));
		}

		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
		// The browser tells the page a moment after it has closed the dialog.
		await expect.poll(() => storedOnboardingCompleted(page)).toBe(true);
	});

	// The store waits for /api/settings before showing the tour (P7.4).
	test('stays hidden when the server says the tour was completed elsewhere', async ({ page }) => {
		await mockSettingsApi(page, { onboardingCompleted: true });
		await page.goto('/');
		await page.waitForLoadState('networkidle');
		await expect(page.locator('main')).toBeVisible();
		await expect(tour(page)).toHaveCount(0);
	});
});
