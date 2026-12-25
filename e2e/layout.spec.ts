import { expect, test } from '@playwright/test';
import { seedSettings } from './helpers/settings-seed';

for (const path of ['/', '/journal', '/memories', '/settings', '/privacy']) {
	test(`the end of ${path} is not hidden behind the navigation`, async ({ page, isMobile }) => {
		test.skip(!isMobile, 'Only small screens have a bottom navigation.');
		await seedSettings(page, { proactiveCheckInsEnabled: false });
		await page.goto(path);
		await page.waitForLoadState('networkidle');
		const { end, navigation } = await page.evaluate(() => {
			const main = document.querySelector('main')!;
			main.scrollTop = main.scrollHeight;
			const page = main.firstElementChild!.lastElementChild!;
			const bar = [...document.querySelectorAll('nav')].find(
				(nav) => getComputedStyle(nav).position === 'fixed'
			)!;
			return {
				end: page.getBoundingClientRect().bottom,
				navigation: bar.getBoundingClientRect().top
			};
		});
		expect(end).toBeLessThanOrEqual(navigation);
	});
}

test('another page begins at its top, and going back leads to where one was', async ({ page }) => {
	await seedSettings(page, { proactiveCheckInsEnabled: false });
	await page.goto('/privacy');
	await page.waitForLoadState('networkidle');
	const frame = page.locator('#content');
	const top = () => frame.evaluate((node) => Math.round(node.scrollTop));
	await expect(page.getByRole('heading', { name: 'Take it with you' })).toBeVisible();
	await frame.evaluate((node) => (node.scrollTop = 600));
	await expect.poll(top).toBe(600);
	await page
		.getByRole('navigation')
		.getByRole('link', { name: 'Settings' })
		.filter({ visible: true })
		.first()
		.click();
	await expect(page).toHaveURL(/settings/);
	await expect.poll(top).toBe(0);
	await page.goBack();
	await expect(page).toHaveURL(/privacy/);
	await expect.poll(top).toBe(600);
});

test('every page works in a browser that keeps nothing', async ({ page }) => {
	await page.addInitScript(() => {
		for (const name of ['localStorage', 'sessionStorage']) {
			Object.defineProperty(window, name, {
				get() {
					throw new DOMException('Storage is switched off.', 'SecurityError');
				}
			});
		}
	});
	const failures: string[] = [];
	page.on('pageerror', (error) => failures.push(`${page.url()}: ${error.message}`));
	for (const path of ['/', '/chat', '/journal', '/journal/write', '/memories', '/settings']) {
		expect((await page.goto(path))?.status(), path).toBe(200);
		await page.waitForLoadState('networkidle');
		await expect(page.locator('#content h1, #content h2').first(), path).toBeAttached();
	}
	expect(failures).toEqual([]);
});
