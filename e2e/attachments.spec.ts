import { expect, test, type Page } from '@playwright/test';
import { composer, lastBubble, openNewConversation, savedMessages } from './helpers/live-chat';

/** One transparent pixel, followed by what a camera writes into a photo: where it was taken. */
const MARK = 'PINEAPPLELIGHTHOUSE';
const PHOTO = Buffer.concat([
	Buffer.from(
		'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
		'base64'
	),
	Buffer.from(MARK)
]);

const BEACH = { name: 'beach.png', mimeType: 'image/png', buffer: PHOTO };
async function choose(page: Page, file = BEACH) {
	const choice = page.getByRole('menuitem', { name: 'Add image or link' });
	// The history drawer may still be closing over the button on small screens.
	await expect(async () => {
		if (!(await choice.isVisible())) {
			await page.getByRole('button', { name: 'Add an image, link, or shared context' }).click();
		}
		await expect(choice).toBeVisible({ timeout: 1_000 });
	}).toPass();
	await choice.click();
	await page.locator('input[type="file"]').first().setInputFiles(file);
	await expect(page.getByRole('button', { name: `Remove ${file.name}` })).toBeVisible();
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
	await page.getByRole('button', { name: 'Send message' }).click();
	expect(await first).toContain('beach.png');
	const again = sent();
	await page.getByRole('alert').getByRole('button', { name: 'Retry' }).click();
	expect(await again).toContain('beach.png');
});

test('a photo that was only chosen is still there after something else was opened', async ({
	page
}) => {
	await openNewConversation(page);
	await choose(page);
	const open = async (what: string) => {
		await page.getByRole('button', { name: 'Add an image, link, or shared context' }).click();
		await page.getByRole('menuitem', { name: what }).click();
	};
	const photo = page.getByRole('button', { name: 'Remove beach.png' });
	await open('Bring something you saw');
	await expect(photo).toBeHidden();
	await open('Add image or link');
	await expect(photo).toBeVisible();
	await page.getByRole('button', { name: 'Add to my message' }).click();
	await expect(page.getByText('An image goes with your next message.')).toBeVisible();
	// It went along once, and is not waiting there again.
	await open('Add image or link');
	await expect(page.getByRole('button', { name: 'Add to my message' })).toBeVisible();
	await expect(photo).toBeHidden();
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

test('a photo as large as phones take them goes along, smaller', async ({ page }) => {
	await openNewConversation(page);
	// Noise is what no format can make small, so this one has more than the three megabytes a message may carry.
	const url = await page.evaluate(() => {
		const canvas = Object.assign(document.createElement('canvas'), { width: 2600, height: 1950 });
		const context = canvas.getContext('2d')!;
		const image = context.createImageData(canvas.width, canvas.height);
		let seed = 7;
		for (let index = 0; index < image.data.length; index++)
			image.data[index] = index % 4 === 3 ? 255 : (seed = (seed * 16807) % 2147483647) % 97;
		context.putImageData(image, 0, 0);
		return canvas.toDataURL('image/jpeg', 0.97);
	});
	const buffer = Buffer.from(url.split(',')[1], 'base64');
	expect(buffer.length).toBeGreaterThan(3 * 1024 * 1024);
	await choose(page, { name: 'beach.jpg', mimeType: 'image/jpeg', buffer });
	await expect(page.getByRole('alert')).toBeHidden();
});

test('a link that was only typed is not left behind in silence', async ({ page }) => {
	await openNewConversation(page);
	const choice = page.getByRole('menuitem', { name: 'Bring something you saw' });
	await expect(async () => {
		if (!(await choice.isVisible()))
			await page.getByRole('button', { name: 'Add an image, link, or shared context' }).click();
		await expect(choice).toBeVisible({ timeout: 1_000 });
	}).toPass();
	await choice.click();
	await page.getByRole('button', { name: 'Add a link' }).click();
	await page.getByRole('textbox', { name: 'Link to preview' }).fill('https://example.com/post');
	await page.getByRole('textbox', { name: 'What you saw' }).fill('What do you think of this?');
	const ask = page.getByRole('button', { name: 'Ask MOONDAY' });
	await ask.click();
	await expect(page.getByRole('alert').filter({ hasText: /link/i })).toBeVisible();
	await expect(page.getByRole('textbox', { name: 'Link to preview' })).toHaveValue(
		'https://example.com/post'
	);
	await page.getByRole('textbox', { name: 'Link to preview' }).fill('');
	await ask.click();
	await expect(page.getByText('What do you think of this?').last()).toBeVisible();
});

test('what could not be sent from there stands in the conversation, and nowhere else', async ({
	page,
	context
}) => {
	const conversationId = await openNewConversation(page);
	const choice = page.getByRole('menuitem', { name: 'Bring something you saw' });
	await expect(async () => {
		if (!(await choice.isVisible()))
			await page.getByRole('button', { name: 'Add an image, link, or shared context' }).click();
		await expect(choice).toBeVisible({ timeout: 1_000 });
	}).toPass();
	await choice.click();
	const saw = page.getByRole('textbox', { name: 'What you saw' });
	await saw.fill('A heron in the rain.');
	await context.setOffline(true);
	await page.getByRole('button', { name: 'Ask MOONDAY' }).click();
	await expect(page.getByText('Not sent', { exact: true })).toBeVisible();
	await expect(saw).toBeHidden();
	await context.setOffline(false);
	await page.getByRole('button', { name: 'Send again: this message' }).click();
	await expect(lastBubble(page)).toContainText('heron');
	const sent = async () =>
		(await savedMessages(page, conversationId)).filter(({ role }) => role === 'user').length;
	await expect.poll(sent).toBe(1);
});

test('a picture that waits for its message is asked about before the page is left', async ({
	page
}) => {
	await openNewConversation(page);
	await choose(page);
	await page.getByRole('button', { name: 'Add to my message' }).click();
	await page.getByRole('link', { name: 'Journal' }).filter({ visible: true }).first().click();
	await page.getByRole('button', { name: 'Stay here' }).click();
	await expect(page.getByText('An image goes with your next message.')).toBeVisible();
});

test('chosen pictures stay with a panel that is closed, and are asked about before the page is left', async ({
	page
}) => {
	await openNewConversation(page);
	const open = async (name: string) => {
		const choice = page.getByRole('menuitem', { name });
		await expect(async () => {
			if (!(await choice.isVisible()))
				await page.getByRole('button', { name: 'Add an image, link, or shared context' }).click();
			await expect(choice).toBeVisible({ timeout: 1_000 });
		}).toPass();
		await choice.click();
	};
	const beach = page.getByRole('button', { name: `Remove ${BEACH.name}` });
	const goElsewhere = async () => {
		await page.getByRole('link', { name: 'Journal' }).filter({ visible: true }).first().click();
		await page.getByRole('button', { name: 'Stay here' }).click();
	};
	await open('Bring something you saw');
	await page.locator('input[type="file"]').first().setInputFiles(BEACH);
	await expect(beach).toBeVisible();
	await page.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(beach).toHaveCount(0);
	await goElsewhere();
	await open('Bring something you saw');
	await beach.click();
	await page.getByRole('button', { name: 'Close', exact: true }).click();

	await choose(page);
	await goElsewhere();
	await expect(beach).toBeVisible();
});

test('a photo that was taken back is not there the next time', async ({ page }) => {
	await openNewConversation(page);
	await choose(page);
	await page.getByRole('button', { name: 'Cancel', exact: true }).click();
	await page.getByRole('button', { name: 'Add an image, link, or shared context' }).click();
	await page.getByRole('menuitem', { name: 'Add image or link' }).click();
	await expect(page.locator('input[type="file"]').first()).toBeAttached();
	await expect(page.getByRole('button', { name: `Remove ${BEACH.name}` })).toBeHidden();
});

test('a picture that is being chosen stays with its conversation', async ({ page, isMobile }) => {
	test.skip(isMobile, 'the list of conversations covers the picture there');
	const first = await openNewConversation(page);
	await openNewConversation(page);
	await choose(page);
	const picture = page.getByRole('button', { name: `Remove ${BEACH.name}` });
	const second = new URL(page.url()).searchParams.get('conversation');
	const open = (id: string | null) =>
		page.evaluate((to) => {
			const link = document.createElement('a');
			link.href = `/chat?conversation=${to}`;
			document.body.append(link);
			link.click();
			link.remove();
		}, id);
	await open(first);
	await expect(page).toHaveURL(new RegExp(first));
	await expect(picture).toBeHidden();
	await open(second);
	await expect(picture).toBeVisible();
});
