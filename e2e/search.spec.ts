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

test('a message far back is on screen, however late the newest ones arrive', async ({ page }) => {
	const word = uniqueWord();
	const own = Date.now().toString().slice(-7);
	const id = (index: number) => `4${own}-0000-4000-8000-${String(index).padStart(12, '0')}`;
	const at = (index: number) => new Date(Date.UTC(2026, 0, 5, 8, index)).toISOString();
	const nobody = { provider: null, model: null, emotionLabel: null, moodScore: null };
	const messages = Array.from({ length: 160 }, (_, index) => ({
		...nobody,
		id: id(index),
		role: index % 2 ? 'assistant' : 'user',
		content: index === 40 ? `The ${word} was on the windowsill.` : `About the garden, ${index}.`,
		emotionConfidence: null,
		createdAt: at(index)
	}));
	const conversation = {
		id: id(999),
		title: 'A long winter',
		summary: null,
		activeCharacterId: null,
		lastEmotionLabel: null,
		createdAt: at(0),
		updatedAt: at(160),
		messages
	};
	const backup = {
		exportedAt: at(200),
		app: { name: 'MOONDAY', schemaVersion: 1 },
		profile: { name: '', bio: '', occupation: '', preferences: {} },
		conversations: [conversation],
		...{ memories: [], moodLogs: [], dailyReflections: [], weeklyReflections: [] },
		undecryptableRows: 0
	};
	const data = { backup, mode: 'merge', preview: false };
	const restored = await page.request.post('/api/import', { data });
	expect(restored.ok(), await restored.text()).toBe(true);

	await seedSettings(page);
	// The end of the conversation is asked for as well, and may come before or after the place that was looked up.
	let wait = 0;
	await page.route(/\/api\/conversations\?conversationId=[^&]+$/, async (route) => {
		await new Promise((resolve) => setTimeout(resolve, wait));
		await route.fallback();
	});
	for (wait of [0, 500]) {
		await page.goto('/memories');
		await expect(async () => {
			await page.keyboard.press('Control+k');
			await expect(palette(page)).toBeVisible({ timeout: 500 });
		}).toPass();
		await field(page).fill(word);
		await palette(page)
			.getByRole('option', { name: new RegExp(`The ${word} was`) })
			.click();
		const message = page.locator('.chat-message-row', { hasText: `The ${word} was` });
		await expect(message).toBeFocused();
		// Long enough for whatever is late.
		await page.waitForTimeout(wait + 300);
		await expect(message).toBeInViewport();
		// A reload leads there again.
		await expect(page).toHaveURL(new RegExp(`message=${id(40)}`));
	}

	// Whoever writes from there is at the end of the conversation again, and stays there.
	const mine = page.locator('.chat-message-row', { hasText: `Thank you, ${word}.` });
	await page.locator('#message').fill(`Thank you, ${word}.`);
	await page.locator('#message').press('Control+Enter');
	await expect(mine).toBeInViewport();
	const reply = page.locator('.chat-message-row').last();
	await expect(reply).toContainText('What is one small next step');
	await page.waitForTimeout(500);
	await expect(reply).toBeInViewport();
});

test('notes and journal entries open on their day', async ({ page }) => {
	const word = uniqueWord();
	await seedSettings(page);
	const post = (path: string, data: object) => page.request.post(path, { data });
	await post('/api/mood', { moodLabel: 'calm', moodScore: 2, note: `Tea with ${word}.` });
	await post('/api/journal/entries', {
		kind: 'free',
		day: '2026-02-03',
		content: `${word} in February.`
	});
	await page.goto('/memories');
	await expect(async () => {
		await page.keyboard.press('Control+k');
		await expect(palette(page)).toBeVisible({ timeout: 500 });
	}).toPass();
	await field(page).fill(word);
	await palette(page)
		.getByRole('option', { name: /^Check-in · Calm/ })
		.click();
	await expect(page).toHaveURL(/\/journal\/day\//);
	await expect(page.getByRole('listitem').filter({ hasText: `Tea with ${word}` })).toBeFocused();

	await page.keyboard.press('Control+k');
	await field(page).fill(word);
	await palette(page)
		.getByRole('option', { name: /^Journal/ })
		.click();
	await expect(page).toHaveURL(/\/journal\/day\/2026-02-03/);
	await expect(page.getByRole('article').filter({ hasText: word })).toBeFocused();
});

test('more than fits on one page is said and found, of whatever kind', async ({ page }) => {
	const word = uniqueWord();
	await seedSettings(page);
	for (let day = 1; day <= 11; day++) {
		await page.request.post('/api/journal/entries', {
			data: {
				kind: 'free',
				day: `2026-03-${String(day).padStart(2, '0')}`,
				content: `The ${word}.`
			}
		});
	}
	await page.goto('/memories');
	await expect(async () => {
		await page.keyboard.press('Control+k');
		await expect(palette(page)).toBeVisible({ timeout: 500 });
	}).toPass();
	await field(page).fill(word);
	const entries = palette(page).getByRole('option', { name: /^Journal/ });
	await expect(entries).toHaveCount(8);
	await expect(palette(page).getByRole('status')).toHaveText('The first 8 places. There are more.');
	await palette(page).getByRole('option', { name: 'Look further back' }).click();
	await expect(entries).toHaveCount(11);
	await expect(palette(page).getByRole('status')).toHaveText('11 places found.');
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

test('the command for the appearance changes what is on screen, also when that follows the system', async ({
	page
}) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await seedSettings(page, { theme: 'system' });
	await page.goto('/');
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
	await page.waitForLoadState('networkidle');
	await page.keyboard.press('Control+k');
	await page.getByRole('combobox').fill('appearance');
	await page.getByRole('option', { name: /dark/i }).first().click();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('"Stay here" begins no new conversation', async ({ page }) => {
	await seedSettings(page);
	await mockSettingsApi(page);
	await page.goto('/memories');
	await page.getByRole('button', { name: 'Add something yourself' }).click();
	await page.getByRole('textbox', { name: 'Content' }).fill('Not saved yet');
	const begun: string[] = [];
	page.on('request', (request) => {
		if (request.method() === 'POST' && request.url().endsWith('/api/conversations'))
			begun.push(request.url());
	});
	await page.keyboard.press('Control+k');
	await field(page).fill('Start a new conversation');
	await page.keyboard.press('Enter');
	await page.getByRole('button', { name: 'Stay here' }).click();
	await expect(page).toHaveURL(/\/memories$/);
	expect(begun).toEqual([]);
});
