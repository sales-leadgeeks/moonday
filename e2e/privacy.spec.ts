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
