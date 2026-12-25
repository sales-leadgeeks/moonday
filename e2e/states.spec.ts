import { expect, test, type Page } from '@playwright/test';
import { openNewConversation } from './helpers/live-chat';
import { seedSettings } from './helpers/settings-seed';

/** What a page says while it does not know yet, and when it could not find out. Never that there is nothing. */
const NOTHING: Record<string, RegExp> = {
	'/memories': /Nothing saved yet/,
	'/journal': /Nothing here yet/,
	'/journal/day/2026-01-02': /Nothing was noted on this day/,
	'/chat': /What’s on your mind|Need an opening line/
};

async function hold(page: Page) {
	const waiting: Array<() => void> = [];
	await page.route('**/api/**', async (route) => {
		await new Promise<void>((resolve) => waiting.push(resolve));
		await route.fallback();
	});
	return () => waiting.splice(0).forEach((go) => go());
}

for (const [path, nothing] of Object.entries(NOTHING)) {
	test(`${path} does not say "nothing" while it is still looking`, async ({ page }) => {
		await seedSettings(page, { proactiveCheckInsEnabled: false });
		const release = await hold(page);
		await page.goto(path);
		await expect(page.getByRole('status').filter({ hasText: 'Looking' }).first()).toBeVisible();
		await expect(page.getByText(nothing)).toHaveCount(0);
		release();
		await page.unroute('**/api/**');
	});

	test(`${path} says that it could not look, and looks again when asked`, async ({ page }) => {
		await seedSettings(page, { proactiveCheckInsEnabled: false });
		await page.route('**/api/**', (route) =>
			route.fulfill({
				status: 500,
				json: { error: { code: 'DATABASE_ERROR', message: 'That did not work.' } }
			})
		);
		await page.goto(path);
		const trouble = page.getByRole('alert').first();
		await expect(trouble).toBeVisible();
		await expect(page.getByText(nothing)).toHaveCount(0);
		await page.unroute('**/api/**');
		const again = page.getByRole('button', { name: /^(Try again|Retry)$/ });
		// The journal has several parts that load by themselves.
		await expect(async () => {
			if (await again.first().isVisible()) await again.first().click();
			await expect(again).toHaveCount(0, { timeout: 300 });
		}).toPass();
		await expect(page.getByRole('alert')).toHaveCount(0);
	});
}

test('a conversation that has not begun shows its greeting from the start', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await openNewConversation(page);
	const greeting = page.locator('.chat-message-row').first();
	await expect(greeting).toBeVisible();
	await page.waitForLoadState('networkidle');
	const hidden = await greeting.evaluate((row) => {
		const thread = row.parentElement!.parentElement!;
		return thread.getBoundingClientRect().top - row.getBoundingClientRect().top;
	});
	expect(hidden).toBeLessThanOrEqual(0);
});
