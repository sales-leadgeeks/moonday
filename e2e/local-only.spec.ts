import { expect, test } from '@playwright/test';
import { lastBubble, send } from './helpers/live-chat';
import { LOCAL_ONLY_BASE_URL } from './helpers/local-only-server';
import { seedSettings } from './helpers/settings-seed';

test.use({ baseURL: LOCAL_ONLY_BASE_URL });

test.beforeEach(async ({ page }) => {
	await seedSettings(page);
});

test('a conversation stays on the machine, and MOONDAY says so', async ({ page }) => {
	const outside: string[] = [];
	page.on('request', (request) => {
		const { origin, protocol } = new URL(request.url());
		if (protocol.startsWith('http') && origin !== LOCAL_ONLY_BASE_URL) outside.push(origin);
	});

	await page.goto('/chat');
	await send(page, 'The rain sounds close tonight.');
	await expect(lastBubble(page)).toContainText(
		'Your own machine read: The rain sounds close tonight.'
	);

	// What would need an online service is off, with the reason.
	await expect(page.getByRole('button', { name: 'Start voice dictation' })).toBeDisabled();
	const research = page.getByRole('button', { name: 'Enable web research' });
	if (await research.isVisible()) {
		await expect(research).toBeDisabled();
		await expect(research).toHaveAttribute('title', /stays on this machine/);
	}

	await page.goto('/settings');
	// Open from the start on a wide screen.
	const section = page.locator('details', { hasText: 'Who answers' });
	if (!(await section.evaluate((element: HTMLDetailsElement) => element.open))) {
		await section.locator('summary').click();
	}
	await expect(page.getByText(/MOONDAY stays on this machine/)).toBeVisible();
	await expect(page.getByText('moon-local')).toBeVisible();

	await page.goto('/privacy');
	await expect(page.getByText(/This MOONDAY is set to stay local/)).toBeVisible();
	await expect(page.getByText('Nobody: dictation is not set up')).toBeVisible();
	expect(outside).toEqual([]);
});
