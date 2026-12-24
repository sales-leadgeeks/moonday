import { expect, test, type Page } from '@playwright/test';
import { lastBubble, openNewConversation, send } from './helpers/live-chat';
import { seedSettings } from './helpers/settings-seed';

const words = (page: Page) => page.getByRole('textbox', { name: 'Your words' });
const calendar = (page: Page) => page.getByRole('region', { name: /^\w+ \d{4}$/ });
const unique = (info: { workerIndex: number }) => `${info.workerIndex}${Date.now()}`;

/** Two weeks ago, so that no other spec is on the same day. */
function anEarlierDay(daysAgo: number): string {
	const date = new Date();
	date.setDate(date.getDate() - daysAgo);
	return new Intl.DateTimeFormat('sv-SE').format(date);
}

test.beforeEach(({ page }) => seedSettings(page));

test('what is written saves itself, survives a reload, and is finished later', async ({
	page
}, info) => {
	const text = `The lighthouse at dusk ${unique(info)}`;
	const day = anEarlierDay(20 + info.workerIndex);
	await page.goto(`/journal/write?day=${day}`);
	await expect(page.getByText('Saves by itself while you write.')).toBeVisible();
	await words(page).fill(text);
	await expect(page.getByText('Saved.', { exact: true })).toBeVisible();
	await expect(page).toHaveURL(/\/journal\/write\/[0-9a-f-]{36}$/);
	await page.reload();
	await expect(words(page)).toHaveValue(text);

	// Unfinished, it waits in the journal.
	await page.goto('/journal');
	await page.getByRole('region', { name: 'Not finished yet' }).getByText(text).click();
	await page.getByRole('textbox', { name: 'Title, if you like' }).fill('The lamp');
	await page.getByRole('button', { name: 'Done' }).click();

	await expect(page).toHaveURL(new RegExp(`/journal/day/${day}$`));
	const entry = page.getByRole('article').filter({ hasText: text });
	await expect(entry.getByRole('heading', { name: 'The lamp' })).toBeVisible();

	await entry.getByRole('button', { name: 'Delete entry: The lamp' }).click();
	await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
	await expect(entry).toBeHidden();
});

test('nothing written is lost when the server cannot be reached', async ({ page }, info) => {
	const text = `Written in a tunnel ${unique(info)}`;
	await page.goto('/journal/write');
	await expect(page.getByText('Saves by itself while you write.')).toBeVisible();
	await page.route('**/api/journal/entries', (route) => route.abort());
	await words(page).fill(text);
	await expect(page.getByRole('alert')).toContainText('only on this page');

	await page.getByRole('main').getByRole('link', { name: 'Journal' }).click();
	const question = page.getByRole('alertdialog', { name: 'Leave without the latest words?' });
	await expect(question).toBeVisible();
	await question.getByRole('button', { name: 'Stay here' }).click();
	await expect(words(page)).toHaveValue(text);

	await page.unroute('**/api/journal/entries');
	// It tries again by itself, or the user asks for it.
	await expect(page.getByText('Saved.', { exact: true })).toBeVisible({ timeout: 20_000 });
	await page.getByRole('main').getByRole('link', { name: 'Journal' }).click();
	await expect(page).toHaveURL(/\/journal$/);
	await expect(page.getByText(text)).toBeVisible();
});

test('leaving in the middle of a sentence saves it first', async ({ page }, info) => {
	const text = `Called away ${unique(info)}`;
	await page.goto('/journal/write');
	await words(page).fill(text);
	await page.getByRole('main').getByRole('link', { name: 'Journal' }).click();
	await expect(page).toHaveURL(/\/journal$/);
	await expect(
		page.getByRole('region', { name: 'Not finished yet' }).getByText(text)
	).toBeVisible();
});

test('a day brings together how it felt, what was said and what was written', async ({
	page
}, info) => {
	const mark = unique(info);
	const mood = await page.request.post('/api/mood', {
		data: {
			moodLabel: 'hopeful',
			moodScore: 3,
			energyLevel: 4,
			stressLevel: 2,
			note: `Note ${mark}`
		}
	});
	expect(mood.status()).toBe(201);
	const conversationId = await openNewConversation(page);
	await send(page, `Something about ferns ${mark}`);
	await expect(lastBubble(page)).toContainText('What is one small next step');

	await page.goto(`/journal/write?conversation=${conversationId}`);
	await words(page).fill(`After we talked ${mark}`);
	await page.getByRole('combobox', { name: 'Goes with a check-in' }).selectOption({ index: 1 });
	await expect(page.getByRole('combobox', { name: 'Goes with a conversation' })).toHaveValue(
		conversationId
	);
	await page.getByRole('button', { name: 'Done' }).click();

	const entry = page.getByRole('article').filter({ hasText: `After we talked ${mark}` });
	await expect(entry).toContainText('Felt ');
	await expect(entry.getByRole('link', { name: new RegExp(mark) })).toHaveAttribute(
		'href',
		`/chat?conversation=${conversationId}`
	);
	const checkIn = page.getByRole('listitem').filter({ hasText: `Note ${mark}` });
	await expect(checkIn).toContainText('Hopeful');

	// What was said that day opens where it was said.
	await page
		.getByRole('region', { name: 'Conversations' })
		.getByRole('link', { name: new RegExp(mark) })
		.click();
	await expect(page).toHaveURL(new RegExp(`conversation=${conversationId}`));
	await page.goBack();

	await checkIn.getByRole('button', { name: /^Delete check-in: Hopeful/ }).click();
	await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
	await expect(checkIn).toBeHidden();
	await expect(entry).toBeVisible();
});

test('MOONDAY reflects on a day only when asked, and says who reads it', async ({ page }) => {
	const requests: string[] = [];
	page.on('request', (request) => {
		if (request.method() === 'POST') requests.push(new URL(request.url()).pathname);
	});
	await page.request.post('/api/mood', { data: { moodLabel: 'calm', moodScore: 2 } });
	await page.goto('/journal');
	await page.getByRole('link', { name: 'Today', exact: true }).click();
	const part = page.getByRole('region', { name: 'A reflection by MOONDAY' });
	await expect(part).toContainText('Journal entries never do.');
	expect(requests).not.toContain('/api/reflections');
	await part.getByRole('button', { name: /^(Let MOONDAY reflect|Write it again)/ }).click();
	await expect(part.getByRole('article')).toContainText('A mixed day with a steady undertone.');
});

test('the calendar leads to every day by keyboard, and not to the future', async ({ page }) => {
	const day = anEarlierDay(45);
	await page.request.post('/api/journal/entries', {
		data: { kind: 'free', day, content: 'Old rain' }
	});
	await page.goto('/journal');
	await expect(page.getByRole('button', { name: 'Next month' })).toBeDisabled();
	const name = new Intl.DateTimeFormat('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric'
	}).format(new Date(`${day}T00:00:00`));
	const cell = calendar(page).getByRole('link', { name: new RegExp(`^${name}, .*journal entr`) });
	for (let step = 0; step < 2 && !(await cell.isVisible()); step++) {
		await page.getByRole('button', { name: 'Previous month' }).focus();
		await page.keyboard.press('Enter');
		await expect(calendar(page)).toHaveAttribute('aria-busy', 'false');
	}
	await cell.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('article').filter({ hasText: 'Old rain' }).first()).toBeVisible();

	await page.goto('/journal/day/2126-01-01');
	await expect(page.getByText('That day has not come yet.')).toBeVisible();
	await page.goto('/journal/day/2026-02-30');
	await expect(page.getByText('There is no such day.')).toBeVisible();
});

test('worrying words in the journal are met with support, and go nowhere else', async ({
	page
}) => {
	const text = 'I do not want to be here anymore.';
	const seenBy = new Set<string>();
	page.on('request', (request) => {
		if (request.postData()?.includes(text)) seenBy.add(new URL(request.url()).pathname);
	});
	await page.goto('/journal/write');
	await words(page).fill(text);
	await expect(page.getByRole('note', { name: 'Support options' })).toBeVisible();
	await expect(page.getByText('Saved.', { exact: true })).toBeVisible();
	expect([...seenBy]).toEqual(['/api/journal/entries']);
});
