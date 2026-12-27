import { expect, test } from '@playwright/test';
import { seedSettings } from './helpers/settings-seed';
import { lastBubble, openNewConversation, send } from './helpers/live-chat';

test('a character is made from another one, heard, chosen, talked to, changed and deleted', async ({
	page
}, info) => {
	await seedSettings(page, { proactiveCheckInsEnabled: false, voiceOutputEnabled: false });
	const name = `Sailor ${info.workerIndex}${Date.now()}`;
	const section = page.getByText('Companion character');
	/** It is open from the start on a wide screen and closed on a phone. */
	const openSection = async () => {
		const create = page.getByRole('link', { name: 'Create a character' });
		await expect(section).toBeVisible();
		if (!(await create.isVisible())) await section.click();
		await expect(create).toBeVisible();
	};
	const openSettings = async () => {
		// The page is server-rendered; its first own request proves that it reacts to clicks.
		const hydrated = page.waitForResponse('**/api/characters');
		await page.goto('/settings');
		await hydrated;
		await openSection();
	};
	await openSettings();
	await page.getByRole('link', { name: 'Make your own from Calm MOONDAY' }).click();

	const nameField = page.getByLabel('Name');
	await expect(nameField).toHaveValue('My Calm MOONDAY');
	await expect(page.getByLabel('Moves like')).toHaveValue('calm');
	await nameField.fill('');
	await page.getByRole('button', { name: 'Save and choose' }).click();
	await expect(page.getByRole('alert')).toHaveText('Give your character a name.');
	await nameField.fill(name);
	await page.getByLabel(/^Humor/).fill('9');
	await page.getByRole('button', { name: 'Try it' }).click();
	await expect(page.getByText(/I hear you. You wrote: "I had a long day/)).toBeVisible();
	await page.getByRole('button', { name: 'Save and choose' }).click();

	await expect(page).toHaveURL(/\/settings$/);
	await openSection();
	await expect(page.getByRole('button', { name: new RegExp(`${name}.*Selected`) })).toBeVisible();

	await openNewConversation(page);
	// Its name is on the reply, but MOONDAY does not introduce itself as whoever a user came up with.
	await expect(lastBubble(page)).toContainText("Hello! I'm here. How are you feeling today?");
	await expect(lastBubble(page)).toContainText(name);
	await send(page, 'Ahoy');
	// The choice survives a reload, although the character is only known once it has loaded.
	await page.reload();
	await expect(lastBubble(page)).toContainText('Ahoy');

	await openSettings();
	await page.getByRole('link', { name: `Edit ${name}` }).click();
	await expect(page.getByLabel(/^Humor/)).toHaveValue('9');
	await page.getByLabel('In a sentence').fill('Speaks like the sea');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await openSection();
	await expect(page.getByText('Speaks like the sea')).toBeVisible();

	// Changed on a phone, while this page stays open.
	const own = (await (await page.request.get('/api/characters')).json()) as Array<
		Record<string, unknown> & { name: string }
	>;
	const data = { ...own.find((one) => one.name === name), description: 'Speaks like the wind' };
	expect((await page.request.put('/api/characters', { data })).ok()).toBe(true);
	await page.getByRole('link', { name: `Edit ${name}` }).click();
	await expect(page.getByLabel('In a sentence')).toHaveValue('Speaks like the wind');
	await page.getByLabel('In a sentence').fill('Speaks like the rain');
	data.description = 'Speaks like the snow';
	expect((await page.request.put('/api/characters', { data })).ok()).toBe(true);
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('alert')).toContainText('This character was changed since');
	await expect(page.getByLabel('In a sentence')).toHaveValue('Speaks like the rain');
	await page.goto('/settings');
	await page
		.getByRole('button', { name: 'Leave' })
		.click({ timeout: 2_000 })
		.catch(() => {});
	await openSection();
	await page.getByRole('button', { name: `Delete ${name}` }).click();
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(page.getByRole('link', { name: `Edit ${name}` })).toBeHidden();
	await expect(page.getByRole('button', { name: /Friendly MOONDAY.*Selected/ })).toBeVisible();
});

test('a character that could not be loaded is not called gone', async ({ page }) => {
	await page.route('**/api/characters', (route) =>
		route.fulfill({ status: 503, json: { error: { code: 'DATABASE_ERROR', message: 'No.' } } })
	);
	await page.goto('/settings/characters/10000000-0000-4000-8000-000000000001');
	await expect(page.getByText('Your characters could not be loaded.')).toBeVisible();
	await expect(page.getByText(/does not exist any more/)).toBeHidden();
	await page.unroute('**/api/characters');
	await page.getByRole('button', { name: 'Try again' }).click();
	await expect(page.getByText(/does not exist any more/)).toBeVisible();
});
