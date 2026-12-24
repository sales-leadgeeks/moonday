import { expect, test, type Page } from '@playwright/test';
import { lastBubble, openNewConversation, send } from './helpers/live-chat';
import { mockSettingsApi, seedSettings } from './helpers/settings-seed';

const palette = (page: Page) => page.getByRole('dialog', { name: 'Search and commands' });
const field = (page: Page) => page.getByRole('combobox', { name: /find your words/ });
/** Letters only: a long number would be taken for a card number. */
const uniqueWord = () =>
	`zq${`${Date.now()}`.replace(/\d/g, (digit) => 'bcdfghjklm'[Number(digit)])}`;

test('words are found in a conversation, and the message opens in its place', async ({ page }) => {
	const word = uniqueWord();
	const conversationId = await openNewConversation(page);
	await send(page, `The ${word} was on the windowsill.`);
	await expect(lastBubble(page)).toContainText('What is one small next step');
	// Something else is open when the user starts to look for it.
	await openNewConversation(page);

	await page.keyboard.press('Control+k');
	await expect(field(page)).toBeFocused();
	await field(page).fill(word.toUpperCase());
	const hit = palette(page).getByRole('option', { name: new RegExp(`^You · .*The ${word} was`) });
	await expect(hit).toBeVisible();
	await expect(hit.locator('mark').first()).toHaveText(word);
	await expect(palette(page).getByRole('status')).toContainText(/places? found/);

	// Down to it and Enter, without a mouse.
	for (let step = 0; step < 6 && (await hit.getAttribute('aria-selected')) !== 'true'; step++) {
		await page.keyboard.press('ArrowDown');
	}
	await expect(field(page)).toHaveAttribute(
		'aria-activedescendant',
		(await hit.getAttribute('id'))!
	);
	await page.keyboard.press('Enter');

	await expect(page).toHaveURL(new RegExp(`conversation=${conversationId}`));
	const message = page.locator('.chat-message-row', { hasText: `The ${word} was` }).first();
	await expect(message).toBeFocused();
	await expect(message).toBeInViewport();
});

test('commands go places, and what is not found is said', async ({ page, isMobile }) => {
	await seedSettings(page);
	await mockSettingsApi(page);
	await page.goto('/journal');
	const open = isMobile
		? page.getByRole('button', { name: 'Search and commands' })
		: page.getByRole('button', { name: 'Search', exact: true });
	// Before the page has taken over, nobody listens yet.
	await expect(async () => {
		await open.click();
		await expect(palette(page)).toBeVisible({ timeout: 500 });
	}).toPass();
	await page.keyboard.press('Escape');
	await expect(palette(page)).toBeHidden();
	await expect(open).toBeFocused();

	await open.click();
	await field(page).fill('memor');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/memories$/);

	await page.keyboard.press('Control+k');
	await field(page).fill('qqxxqqxx');
	await expect(palette(page).getByText('Nothing with these words.')).toBeVisible();
	await expect(palette(page).getByRole('status')).toHaveText('Nothing found.');
	await expect(palette(page).getByRole('option')).toHaveCount(0);
});

test('people who can help are found by the word for what is wrong', async ({ page }) => {
	await seedSettings(page);
	await mockSettingsApi(page);
	await page.goto('/memories');
	await expect(async () => {
		await page.keyboard.press('Control+k');
		await expect(palette(page)).toBeVisible({ timeout: 500 });
	}).toPass();
	await field(page).fill('crisis');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog', { name: 'People who can help' })).toBeVisible();
});
