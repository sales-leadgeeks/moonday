import { expect, test } from '@playwright/test';
import { lastBubble, openNewConversation, savedMessages, send } from './helpers/live-chat';
import { mockSettingsApi, seedSettings } from './helpers/settings-seed';

const conversation = {
	id: '11111111-1111-4111-8111-111111111111',
	title: 'A conversation with a title that can wrap naturally',
	activeCharacterId: 'friendly',
	characterKey: 'friendly',
	summary: 'We reflected on making room for one manageable next step.',
	memoryExtractionEnabled: true,
	createdAt: '2026-07-23T08:00:00.000Z',
	updatedAt: '2026-07-23T09:30:00.000Z'
};

const messages = [
	{
		id: '22222222-2222-4222-8222-222222222222',
		conversationId: conversation.id,
		role: 'user',
		content: 'I have too many open thoughts and want to find one small next step.',
		createdAt: '2026-07-23T09:29:00.000Z'
	},
	{
		id: '33333333-3333-4333-8333-333333333333',
		conversationId: conversation.id,
		role: 'assistant',
		content:
			'That sounds closer to overload than laziness. Let us choose the smallest thought that deserves your attention first.',
		emotionLabel: 'overwhelmed',
		moodScore: -3,
		createdAt: '2026-07-23T09:30:00.000Z'
	}
];

test.beforeEach(async ({ page }) => {
	await seedSettings(page);
	await mockSettingsApi(page);
	await page.route('**/api/conversations**', async (route) => {
		if (route.request().method() !== 'GET') return route.continue();
		await route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({
				conversations: [conversation],
				messages: { [conversation.id]: messages }
			})
		});
	});
	await page.route('**/api/daily-continuity', (route) =>
		route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
	);
});

test('wide chat prioritizes the active conversation and keeps controls accessible', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/chat');

	const desktopHistory = page.locator('aside[aria-label="Conversation history"]').first();
	await expect(desktopHistory.getByText('Recent moments')).toBeVisible();
	const historyBox = await desktopHistory.boundingBox();
	const composerBox = await page.getByRole('textbox', { name: 'Share a thought…' }).boundingBox();
	expect(historyBox?.width).toBeGreaterThanOrEqual(270);
	expect(composerBox?.width).toBeGreaterThan(historyBox?.width || 0);

	await expect(page.getByRole('button', { name: 'Start voice dictation' })).toBeVisible();
	await expect(
		page.getByRole('button', { name: "Don't suggest memories from this message" })
	).toBeVisible();
	await expect(page.getByRole('button', { name: 'Enable web research' })).toBeVisible();
});

test('narrow desktop opens conversation history as a drawer', async ({ page }) => {
	await page.setViewportSize({ width: 1024, height: 800 });
	await page.goto('/chat');

	const drawer = page.getByRole('dialog', { name: 'Conversation history' });
	const opener = page.getByRole('button', { name: 'Open conversation history', exact: true });
	await expect(drawer).toBeHidden();
	// Before the page has taken over, nobody listens yet.
	await expect(async () => {
		await opener.click();
		await expect(drawer.getByText('Recent moments')).toBeVisible({ timeout: 500 });
	}).toPass();
	await page.getByRole('button', { name: 'Close conversation history' }).click();
	await expect(drawer).toBeHidden();
	// The focus goes back to where it came from.
	await expect(opener).toBeFocused();
});

test('mobile header collapses secondary actions into a More menu', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });
	await page.goto('/chat');

	const more = page.getByRole('button', { name: 'More chat actions' });
	await expect(more).toBeVisible();
	await expect(page.getByRole('button', { name: 'Summary' })).toBeHidden();
	const box = await more.boundingBox();
	expect(box?.width).toBeGreaterThanOrEqual(44);
	expect(box?.height).toBeGreaterThanOrEqual(44);

	const menu = page.getByRole('menu', { name: 'More chat actions' });
	// Retry the click until the page has hydrated and the handler is attached.
	await expect(async () => {
		if (!(await menu.isVisible())) await more.click();
		await expect(menu).toBeVisible({ timeout: 1000 });
	}).toPass();
	for (const name of ['Summary', /voice/, 'Breathe with me', 'Companion context']) {
		const item = menu.getByRole('menuitem', { name });
		await expect(item).toBeVisible();
		expect((await item.boundingBox())?.height).toBeGreaterThanOrEqual(44);
	}

	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(overflow).toBeLessThanOrEqual(0);
});

for (const [name, size] of Object.entries({
	'at 200 % zoom': { width: 640, height: 400 },
	'on a phone on its side': { width: 740, height: 360 },
	'at 400 % zoom': { width: 320, height: 256 },
	'on a large screen at 200 % zoom': { width: 960, height: 440 }
})) {
	test(`there is room to read and to go elsewhere ${name}`, async ({ page }) => {
		await page.setViewportSize(size);
		await page.goto('/chat');
		await expect(
			page.locator('.chat-message-row', { hasText: 'That sounds closer to overload' })
		).toBeInViewport();
		const thread = await page.locator('#chat-thread').boundingBox();
		expect(thread!.height).toBeGreaterThan(size.height * 0.45);
		await expect(page.getByRole('textbox', { name: 'Share a thought…' })).toBeInViewport();
		const navigation = page.getByRole('navigation', { name: 'Main' });
		for (const link of ['Home', 'Reflections', 'Journal', 'Memories', 'Settings']) {
			await expect(navigation.getByRole('link', { name: link })).toBeInViewport({ ratio: 1 });
		}
		await expect(navigation.getByRole('button', { name: 'Search' })).toBeInViewport({ ratio: 1 });
		await navigation.getByRole('button', { name: 'Need a person right now?' }).click();
		await expect(page.getByRole('dialog')).toBeVisible();
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
		).toBe(0);
	});
}

test('a message that could not be sent can be read on a small phone, next to the way to a person', async ({
	page,
	context
}) => {
	await page.setViewportSize({ width: 375, height: 553 });
	await openNewConversation(page);
	await send(page, 'I want to die.');
	await expect(page.getByRole('button', { name: 'Put this away' })).toBeVisible();
	await context.setOffline(true);
	await send(page, 'Is anybody there?');
	await expect(page.getByText('Not sent', { exact: true })).toBeInViewport({ ratio: 1 });
	const field = page.locator('#message');
	await expect(field).toBeInViewport({ ratio: 1 });
	const thread = await page.locator('#chat-thread').boundingBox();
	expect(thread!.height).toBeGreaterThan(60);
});

test('the first stop of the keyboard leads past the history to the message field', async ({
	page
}) => {
	await openNewConversation(page);
	await page.reload();
	await page.waitForLoadState('networkidle');
	await page.keyboard.press('Tab');
	const skip = page.getByRole('link', { name: 'Skip to the message field' });
	await expect(skip).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.locator('#message')).toBeFocused();
});

for (const viewport of [
	{ width: 320, height: 568 },
	{ width: 412, height: 839 }
]) {
	test(`everything about a shared picture can be reached at ${viewport.width}px`, async ({
		page
	}) => {
		await page.setViewportSize(viewport);
		await openNewConversation(page);
		const choice = page.getByRole('menuitem', { name: 'Bring something you saw' });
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
			.setInputFiles({
				name: 'post.png',
				mimeType: 'image/png',
				buffer: Buffer.from(
					'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
					'base64'
				)
			});
		const ask = page.getByRole('button', { name: 'Ask MOONDAY' });
		await ask.scrollIntoViewIfNeeded();
		// A real click, at the place where a finger would land.
		await ask.click({ trial: true });
		await expect(ask).toBeInViewport({ ratio: 1 });
	});
}

test('a new day is begun where the conversation opens', async ({ page }) => {
	const id = await openNewConversation(page);
	for (const [index, words] of ['One.', 'Two.', 'Three.'].entries()) {
		await send(page, `[[fake:long]] ${words}`);
		await expect.poll(async () => (await savedMessages(page, id)).length).toBe(3 + index * 2);
		await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible();
	}
	const hour = await page.evaluate(() => new Date().getHours());
	const settings = {
		proactiveCheckInsEnabled: true,
		proactiveCheckInFrequency: 'daily',
		proactiveCheckInTime: hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
	};
	await mockSettingsApi(page, settings);
	await seedSettings(page, settings);
	await page.route('**/api/daily-continuity*', (route) =>
		route.fulfill({ json: { continuity: { source: 'stress' } } })
	);
	await page.goto(`/chat?conversation=${id}`);
	await expect(page.getByRole('region', { name: 'A new day, a gentle choice' })).toBeInViewport();
});

test('a setting that was changed in another tab is not put back by this one', async ({
	page,
	context
}) => {
	const other = await context.newPage();
	await page.goto('/settings');
	await other.goto('/settings');
	for (const tab of [page, other]) {
		await tab.waitForLoadState('networkidle');
		await tab.locator('details').evaluateAll((all) => {
			for (const details of all) (details as HTMLDetailsElement).open = true;
		});
	}
	await other.getByRole('combobox', { name: /^Theme/ }).selectOption('light');
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
	// This one changes something else.
	await page.getByLabel('Local emergency number').fill('555 0100');
	await expect(other.getByLabel('Local emergency number')).toHaveValue('555 0100');
	const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('moonday_settings')!));
	expect(stored).toMatchObject({ theme: 'light', localEmergencyNumber: '555 0100' });

	// Typed one after the other, while the other tab hears of every single digit.
	const number = page.getByLabel('Local emergency number');
	await number.fill('');
	await number.pressSequentially('0211234567', { delay: 60 });
	await expect(number).toHaveValue('0211234567');
	await expect(other.getByLabel('Local emergency number')).toHaveValue('0211234567');
	await expect(number).toHaveValue('0211234567');
});

test('whoever scrolls up while a reply is written stays there', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 640 });
	await openNewConversation(page);
	const long = Array.from({ length: 60 }, (_, index) => `Line ${index} of a long message.`);
	await send(page, `[[fake:slow=140]] ${long.join('\n')}`);
	await expect(lastBubble(page)).toContainText('I hear');
	const thread = page.locator('#chat-thread');
	const fromTheEnd = () =>
		thread.evaluate((node) => node.scrollHeight - node.scrollTop - node.clientHeight);
	await expect.poll(fromTheEnd).toBeLessThan(5);
	await thread.hover();
	// Small steps, as a wheel or a finger makes them: each of them is still near the end.
	for (let step = 0; step < 8; step++) {
		await page.mouse.wheel(0, -40);
		await page.waitForTimeout(60);
	}
	await expect(page.getByRole('button', { name: 'Stop this reply' })).toBeVisible();
	expect(await fromTheEnd()).toBeGreaterThan(200);
	// Back at the end it follows again.
	await page.mouse.wheel(0, 5_000);
	await page.waitForTimeout(700);
	expect(await fromTheEnd()).toBeLessThan(80);
	// While it is still being written. What comes under a finished one is another matter, and the next test.
	await expect(page.getByRole('button', { name: 'Stop this reply' })).toBeVisible();
});

test('what comes under a reply does not push it off a small screen', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 640 });
	await openNewConversation(page);
	const more = Array.from({ length: 7 }, (_, index) => `Line ${index} about bread.`).join('\n');
	await send(page, `I want to learn to bake bread this winter, please remember that.\n${more}`);
	const thread = page.locator('#chat-thread');
	const suggestion = page.getByRole('button', { name: /^Save memory/ }).first();
	await expect(suggestion).toBeAttached();
	await page.waitForTimeout(700);
	const [frame, reply] = await Promise.all([thread.boundingBox(), lastBubble(page).boundingBox()]);
	expect(reply!.y).toBeGreaterThanOrEqual(frame!.y - 1);
	// The end is still there for whoever wants it.
	expect(
		await thread.evaluate((node) => node.scrollHeight - node.scrollTop - node.clientHeight)
	).toBeGreaterThan(20);
});
