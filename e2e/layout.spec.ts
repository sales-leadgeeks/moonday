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
