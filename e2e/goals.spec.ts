import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { mockSettingsApi, seedSettings } from './helpers/settings-seed';

// Real API and database. Letters only: a long number would be taken for a card number.
const uniqueWord = (info: TestInfo) =>
	`${info.workerIndex}${Date.now()}`.replace(/\d/g, (digit) => 'bcdfghjklm'[Number(digit)]);

const card = (page: Page, title: string) =>
	page.locator('[data-memory-id]').filter({ hasText: title });

test('a goal is written down, picked up on the home page and marked as done', async ({
	page
}, info) => {
	await seedSettings(page);
	const title = `Learn to bake ${uniqueWord(info)}`;
	await page.goto('/memories?show=ongoing');
	await page.getByRole('button', { name: 'Add something yourself' }).click();
	const form = page.getByRole('region', { name: 'What should MOONDAY remember?' });
	await form.getByRole('button', { name: 'Remember this' }).click();
	await expect(form.getByRole('alert')).toContainText('cannot be empty');
	await form.getByLabel('Title').fill(title);
	await form.getByLabel('Content').fill('Bake a sourdough bread without looking anything up.');
	await expect(form.getByLabel('Category')).toHaveValue('personal_goal');
	await form.getByLabel(/^Importance/).fill('10');
	await form.getByRole('button', { name: 'Remember this' }).click();
	await expect(form).toBeHidden();
	await expect(card(page, title)).toBeVisible();

	await page.goto('/');
	const open = page.getByRole('region', { name: 'Still open' });
	await expect(open.getByRole('listitem').filter({ hasText: title })).toBeVisible();
	await open.getByRole('button', { name: `Mark as done: ${title}` }).click();
	await expect(open.getByRole('listitem').filter({ hasText: title })).toBeHidden();
	// The button went with it, and the keyboard goes on from here, not from the top of the page.
	expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY');

	await page.goto('/memories?show=ongoing');
	await expect(page.getByRole('heading', { name: 'Things worth remembering' })).toBeVisible();
	await expect(card(page, title)).toBeHidden();
	await page.getByLabel('Filter by category').selectOption('personal_goal');
	await card(page, title)
		.getByRole('button', { name: `Open again: ${title}` })
		.click();
	await expect(card(page, title).getByRole('button', { name: /Mark as done/ })).toBeVisible();
	await card(page, title)
		.getByRole('button', { name: /Mark as done/ })
		.click();
	await expect(card(page, title)).toContainText('Done');
});

test('a new day opens with something the user wanted to be asked about', async ({ page }) => {
	const settings = {
		proactiveCheckInsEnabled: true,
		proactiveCheckInFrequency: 'daily',
		proactiveCheckInTime: 'morning'
	};
	await seedSettings(page, settings);
	// The settings on the server are shared by all specs, and others turn this off.
	await mockSettingsApi(page, settings);
	await page.clock.setFixedTime(new Date('2026-07-24T08:00:00'));
	const continuity = { source: 'thread', memoryId: 'exam-1', title: 'The driving test' };
	let asked = '';
	await page.route('**/api/daily-continuity**', (route) => {
		asked = new URL(route.request().url()).searchParams.get('timeZone') ?? '';
		return route.fulfill({ json: { continuity } });
	});
	let completed: unknown = null;
	await page.route('**/api/memories', (route) => {
		if (route.request().method() !== 'PUT') return route.continue();
		completed = route.request().postDataJSON();
		return route.fulfill({ json: { id: 'exam-1', completedAt: '2026-07-24T08:00:00.000Z' } });
	});

	await page.goto('/chat');
	const opening = page.getByRole('region', { name: 'A new day, a gentle choice' });
	await expect(opening).toContainText('This was still open: “The driving test.”');
	expect(asked).not.toBe('');
	await opening.getByRole('button', { name: 'That’s done' }).click();
	await expect(opening).toBeHidden();
	expect(completed).toEqual({ id: 'exam-1', completed: true });
});
