import { expect, test } from '@playwright/test';
import { lastBubble, openNewConversation } from './helpers/live-chat';
import { mockSettingsApi, seedSettings } from './helpers/settings-seed';

test.describe('in a browser that asks for Indonesian', () => {
	test.use({ locale: 'id-ID' });

	test('the page arrives in Indonesian, before any script has run', async ({ request }) => {
		const html = await (
			await request.get('/', { headers: { 'Accept-Language': 'id-ID,id' } })
		).text();
		expect(html).toContain('<html lang="id">');
		expect(html).toContain('Bicara dengan MOONDAY');
		expect(html).toContain('MOONDAY Ramah');
		expect(html).not.toContain('Talk to MOONDAY');
	});

	test('what goes wrong while a reply streams is explained in Indonesian', async ({ page }) => {
		await openNewConversation(page, 'id');
		await expect(lastBubble(page)).toContainText('Halo! Aku di sini sebagai MOONDAY Ramah.');
		await page
			.getByRole('textbox', { name: 'Ceritakan saja…' })
			.fill('[[fake:error=rate_limit]] Halo');
		await page.getByRole('button', { name: 'Kirim pesan' }).click();
		await expect(page.getByRole('alert')).toContainText('Batas layanan AI tercapai.');
		await expect(
			page.getByRole('button', { name: 'Butuh bantuan orang lain sekarang?' }).first()
		).toBeVisible();
	});
});

test('the language can be changed in the settings, and stays', async ({ page }) => {
	await seedSettings(page);
	await mockSettingsApi(page);
	await page.goto('/settings');
	const appearance = page.locator('details', { hasText: 'Theme' });
	if (!(await appearance.evaluate((element: HTMLDetailsElement) => element.open))) {
		await appearance.locator('summary').click();
	}
	await page.getByLabel('Language of this app').selectOption('id');
	await expect(page.getByRole('heading', { name: 'Atur MOONDAY-mu' })).toBeVisible();
	await expect(page.locator('html')).toHaveAttribute('lang', 'id');

	await page.goto('/journal');
	await expect(
		page.getByRole('heading', { name: 'Cuaca hatimu, dari waktu ke waktu' })
	).toBeVisible();
	await expect(page.locator('html')).toHaveAttribute('lang', 'id');
});
