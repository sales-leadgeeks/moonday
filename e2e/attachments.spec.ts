import { expect, test } from '@playwright/test';
import { openNewConversation, savedMessages } from './helpers/live-chat';

/** One transparent pixel, followed by bytes that are easy to find again. */
const MARK = 'PINEAPPLELIGHTHOUSE';
const PHOTO = Buffer.concat([
	Buffer.from(
		'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
		'base64'
	),
	Buffer.from(MARK)
]);

test('a photo is gone from the browser and the server after the reply', async ({ page }) => {
	const conversationId = await openNewConversation(page);
	const choice = page.getByRole('menuitem', { name: 'Add image or link' });
	// The history drawer may still be closing over the button on small screens.
	await expect(async () => {
		if (!(await choice.isVisible())) {
			await page.getByRole('button', { name: 'Add an image, link, or shared context' }).click();
		}
		await expect(choice).toBeVisible({ timeout: 1_000 });
	}).toPass();
	await choice.click();
	await page
		.locator('input[type="file"]')
		.first()
		.setInputFiles({ name: 'beach.png', mimeType: 'image/png', buffer: PHOTO });
	await expect(page.getByRole('button', { name: 'Remove beach.png' })).toBeVisible();
	const reply = page.waitForRequest((request) => request.url().endsWith('/api/chat'));
	await page.getByRole('button', { name: 'Add to my message' }).click();
	// It waits for the words that go with it.
	await expect(page.getByText('An image goes with your next message.')).toBeVisible();
	await page.locator('textarea').first().fill('Where might this be?');
	await page.getByRole('button', { name: 'Send message' }).click();
	const sent = (await reply).postData()!;
	expect(sent).toContain('beach.png');
	expect(sent).toContain('Where might this be?');
	await expect(page.getByText('An image goes with your next message.')).toBeHidden();
	await expect.poll(async () => (await savedMessages(page, conversationId)).length).toBe(3);

	const kept = await page.evaluate(async () => {
		const databases = await indexedDB.databases();
		const caches = await window.caches.keys();
		return JSON.stringify([{ ...localStorage }, { ...sessionStorage }, databases, caches]);
	});
	const exported = await (await page.request.get('/api/export')).text();
	const encoded = PHOTO.toString('base64').slice(-24);
	for (const place of [kept, exported]) {
		expect(place).not.toContain('beach.png');
		expect(place).not.toContain(encoded);
	}
	await page.reload();
	await expect(page.locator('.chat-message-row').last()).toBeVisible();
	await expect(page.locator('main img[src^="data:"]')).toHaveCount(0);
});
