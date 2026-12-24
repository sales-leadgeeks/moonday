import { expect, test, type Page } from '@playwright/test';
import { openNewConversation, savedMessages, send } from './helpers/live-chat';

// These specs delete what others would still need, so they have a project of their own that runs last.
test.describe.configure({ mode: 'serial' });

type Report = { stored: Record<string, { count: number }>; hasProfile: boolean };
const stored = async (page: Page) => (await (await page.request.get('/api/data')).json()) as Report;

test('deleting check-ins leaves everything else', async ({ page }) => {
	const conversationId = await openNewConversation(page);
	await send(page, 'I went for a walk.');
	await expect.poll(async () => (await savedMessages(page, conversationId)).length).toBe(3);
	await page.request.post('/api/mood', { data: { moodLabel: 'calm', moodScore: 2 } });

	await page.goto('/privacy');
	await page.getByRole('button', { name: 'Delete check-ins' }).click();
	const dialog = page.getByRole('alertdialog');
	await expect(dialog).toContainText('check-in');
	await dialog.getByRole('button', { name: 'Cancel' }).click();
	expect((await stored(page)).stored.moodLogs.count).toBeGreaterThan(0);

	await page.getByRole('button', { name: 'Delete check-ins' }).click();
	await dialog.getByRole('button', { name: 'Delete check-ins' }).click();
	await expect(page.getByText('Check-ins deleted.')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Delete check-ins' })).toBeDisabled();
	const report = await stored(page);
	expect(report.stored.moodLogs.count).toBe(0);
	expect(report.stored.messages.count).toBeGreaterThanOrEqual(3);
});

test('what was deleted is gone from every open page', async ({ page, context }) => {
	const conversationId = await openNewConversation(page);
	await send(page, 'A sentence that has to go.');
	await expect.poll(async () => (await savedMessages(page, conversationId)).length).toBe(3);
	const other = await context.newPage();
	await other.goto(`/chat?conversation=${conversationId}`);
	const spoken = (where: Page) =>
		where.locator('.chat-message-row').filter({ hasText: 'A sentence that has to go.' });
	await expect(spoken(other)).not.toHaveCount(0);

	// Through the application, so that the page keeps what it has loaded.
	await page.getByRole('link', { name: 'Private by design' }).click();
	await page.getByRole('button', { name: 'Delete conversations' }).click();
	await page.getByRole('alertdialog').getByRole('button', { name: 'Delete conversations' }).click();
	await expect(page.getByText('Conversations deleted.')).toBeVisible();
	await expect(other.locator('.chat-message-row').last()).toBeVisible();
	await expect(spoken(other)).toHaveCount(0);
	await page.getByRole('link', { name: 'Reflections' }).first().click();
	await expect(page.locator('.chat-message-row').last()).toBeVisible();
	await expect(spoken(page)).toHaveCount(0);
	await expect(page.getByText('A sentence that has to go.')).toHaveCount(0);
});

test('a deleted setting does not come back from another tab', async ({ page, context }) => {
	await openNewConversation(page);
	const other = await context.newPage();
	await other.goto('/settings');
	const number = other.getByLabel(/emergency number/i);
	const saved = other.waitForResponse(
		(response) =>
			response.url().endsWith('/api/settings') && response.request().method() === 'PATCH'
	);
	await number.fill('118');
	await number.blur();
	await saved;

	await page.goto('/privacy');
	await page.getByRole('button', { name: 'Delete everything' }).click();
	const reloaded = other.waitForEvent('load');
	await page.getByRole('alertdialog').getByRole('button', { name: 'Delete everything' }).click();
	await reloaded;
	await expect
		.poll(async () => JSON.stringify(await (await page.request.get('/api/settings')).json()))
		.not.toContain('118');
	await other.reload();
	await other.waitForLoadState('networkidle');
	expect(await (await page.request.get('/api/settings')).text()).not.toContain('118');
	expect(await other.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain('118');
});

test('deleting everything starts over', async ({ page }) => {
	const conversationId = await openNewConversation(page);
	await send(page, 'Something I want gone.');
	await expect.poll(async () => (await savedMessages(page, conversationId)).length).toBe(3);

	await page.goto('/privacy');
	await page.getByRole('button', { name: 'Delete everything' }).click();
	const reloaded = page.waitForEvent('load');
	await page.getByRole('alertdialog').getByRole('button', { name: 'Delete everything' }).click();
	await reloaded;

	const gone = await page.request.get(`/api/conversations?conversationId=${conversationId}`);
	expect(gone.status()).toBe(404);
	expect((await stored(page)).stored.memories.count).toBe(0);
	const settings = await page.evaluate(() => localStorage.getItem('moonday_settings'));
	expect(settings ?? '').not.toContain('"onboardingCompleted":true');
});
