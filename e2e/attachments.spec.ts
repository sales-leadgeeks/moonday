import { expect, test, type Page } from '@playwright/test';
import { composer, openNewConversation, savedMessages } from './helpers/live-chat';

/** One transparent pixel, followed by what a camera writes into a photo: where it was taken. */
const MARK = 'PINEAPPLELIGHTHOUSE';
const PHOTO = Buffer.concat([
	Buffer.from(
		'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
		'base64'
	),
	Buffer.from(MARK)
]);

async function choose(page: Page) {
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
}

test('a photo is gone from the browser and the server after the reply', async ({ page }) => {
	const conversationId = await openNewConversation(page);
	await choose(page);
	const reply = page.waitForRequest((request) => request.url().endsWith('/api/chat'));
	await page.getByRole('button', { name: 'Add to my message' }).click();
	// It waits for the words that go with it.
	await expect(page.getByText('An image goes with your next message.')).toBeVisible();
	await page.locator('textarea').first().fill('Where might this be?');
	await page.getByRole('button', { name: 'Send message' }).click();
	const sent = (await reply).postData()!;
	expect(sent).toContain('beach.png');
	expect(sent).toContain('Where might this be?');
	const [{ dataUrl }] = (JSON.parse(sent) as { images: Array<{ dataUrl: string }> }).images;
	const picture = Buffer.from(dataUrl.split(',')[1], 'base64');
	expect(picture.subarray(1, 4).toString()).toBe('PNG');
	expect(picture.includes(MARK)).toBe(false);
	await expect(page.getByText('An image goes with your next message.')).toBeHidden();
	await expect.poll(async () => (await savedMessages(page, conversationId)).length).toBe(3);

	const kept = await page.evaluate(async () => {
		const databases = await indexedDB.databases();
		const caches = await window.caches.keys();
		return JSON.stringify([{ ...localStorage }, { ...sessionStorage }, databases, caches]);
	});
	const exported = await (await page.request.get('/api/export')).text();
	const encoded = dataUrl.slice(-40);
	for (const place of [kept, exported]) {
		expect(place).not.toContain('beach.png');
		expect(place).not.toContain(encoded);
	}
	await page.reload();
	await expect(page.locator('.chat-message-row').last()).toBeVisible();
	await expect(page.locator('main img[src^="data:"]')).toHaveCount(0);
});

test('a photo that was only chosen goes along, and again when the reply is asked for again', async ({
	page
}) => {
	await openNewConversation(page);
	await choose(page);
	const sent = () =>
		page.waitForRequest((request) => request.url().endsWith('/api/chat')).then((r) => r.postData());
	const first = sent();
	await composer(page).fill('What is on this picture? [[fake:cut]]');
	await composer(page).press('Enter');
	expect(await first).toContain('beach.png');
	const again = sent();
	await page.getByRole('alert').getByRole('button', { name: 'Retry' }).click();
	expect(await again).toContain('beach.png');
});

test('what is added later comes on top of what is there, and a typed link is not left behind', async ({
	page
}) => {
	await openNewConversation(page);
	await choose(page);
	await page.getByRole('button', { name: 'Add to my message' }).click();
	await choose(page);
	const link = page.getByLabel('Link preview');
	await link.fill('https://example.com/post');
	await page.getByRole('button', { name: 'Add to my message' }).click();
	await expect(page.getByRole('alert')).toContainText('The link is not part of it yet');
	// Nor when the message is sent at once.
	const field = page.locator('textarea').first();
	await field.fill('What do you see?');
	await page.getByRole('button', { name: 'Send message' }).click();
	await expect(page.getByRole('alert')).toContainText('The link is not part of it yet');
	await expect(field).toHaveValue('What do you see?');
	await field.fill('');
	await link.fill('');
	await page.getByRole('button', { name: 'Add to my message' }).click();
	await expect(page.getByText('2 images go with your next message.')).toBeVisible();

	// A file that only calls itself a picture.
	await page.getByRole('button', { name: 'Add an image, link, or shared context' }).click();
	await page.getByRole('menuitem', { name: 'Add image or link' }).click();
	await page
		.locator('input[type="file"]')
		.first()
		.setInputFiles({ name: 'not.png', mimeType: 'image/png', buffer: Buffer.from('words') });
	await expect(page.getByRole('alert')).toContainText('Choose a PNG');
});
