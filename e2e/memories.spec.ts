import { expect, test, type Page } from '@playwright/test';
import { seedSettings } from './helpers/settings-seed';

const unique = (info: { workerIndex: number }) =>
	`${info.workerIndex}${Date.now()}`.replace(/\d/g, (digit) => 'bcdfghjklm'[Number(digit)]);
async function remember(page: Page, title: string, content: string) {
	const response = await page.request.post('/api/memories', {
		data: { type: 'preference', title, content, importance: 5, confidence: 0.9 }
	});
	expect(response.ok()).toBe(true);
	return (await response.json()) as { id: string; createdAt: string };
}

test.beforeEach(({ page }) => seedSettings(page));

test('a forgotten memory comes back exactly as it was', async ({ page }, info) => {
	const title = `Ferry ${unique(info)}`;
	const { id, createdAt } = await remember(page, title, `Takes the early ferry, ${title}.`);
	await page.goto(`/memories?focus=${id}`);
	await page.getByRole('button', { name: `Forget this memory: ${title}` }).click();
	await page.getByRole('button', { name: 'Forget', exact: true }).click();
	await expect(page.getByRole('heading', { name: title })).toBeHidden();
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(page.getByRole('heading', { name: title })).toBeVisible();
	const all = (await (await page.request.get('/api/memories')).json()) as Array<{ id: string }>;
	expect(all.find((memory) => memory.id === id)).toMatchObject({ createdAt });
});

test('a long memory can be read to its end', async ({ page }, info) => {
	const title = `Recipe ${unique(info)}`;
	const { id } = await remember(page, title, `${'Stir it slowly. '.repeat(60)}The end of it.`);
	await page.goto(`/memories?focus=${id}`);
	const card = page.locator(`[data-memory-id="${id}"]`);
	const all = card.getByRole('button', { name: `Show all of “${title}”` });
	await all.click();
	await expect(card.getByRole('button', { name: `Show less of “${title}”` })).toHaveAttribute(
		'aria-expanded',
		'true'
	);
	const isWhole = await card
		.getByText('The end of it.')
		.evaluate((text) => text.scrollHeight <= text.clientHeight + 1);
	expect(isWhole).toBe(true);
});

test('help appears while somebody writes a memory, or about themselves', async ({ page }) => {
	const help = page.getByRole('note', { name: 'Support options' });
	await page.goto('/memories');
	await page.getByRole('button', { name: 'Add something yourself' }).click();
	const content = page.getByRole('textbox', { name: 'Content' });
	await content.fill('I like tea.');
	await expect(help).toBeHidden();
	await content.fill('I want to kill myself.');
	await expect(help).toBeVisible();

	await page.goto('/settings');
	const about = page.getByRole('textbox', { name: 'About you' });
	if (!(await about.isVisible())) await page.getByText('Your profile', { exact: true }).click();
	await expect(about).toBeEnabled();
	await about.fill('I want to kill myself.');
	await expect(help).toBeVisible();
	await about.fill('');
	await expect(help).toBeHidden();
});

test('words in a form are not lost by a wrong step', async ({ page }) => {
	await page.goto('/memories');
	await page.getByRole('button', { name: 'Add something yourself' }).click();
	await page.getByRole('textbox', { name: 'Content' }).fill('Half a thought');
	const link = page.getByRole('link', { name: 'Journal' }).filter({ visible: true }).first();
	await link.click();
	const question = page.getByRole('alertdialog', { name: 'Leave without saving?' });
	await question.getByRole('button', { name: 'Stay here' }).click();
	await expect(page.getByRole('textbox', { name: 'Content' })).toHaveValue('Half a thought');
	await link.click();
	await question.getByRole('button', { name: 'Leave' }).click();
	await expect(page).toHaveURL(/\/journal$/);
});

test('whoever corrects what was corrected elsewhere meanwhile sees both', async ({
	page
}, info) => {
	const title = `Tea ${unique(info)}`;
	const { id } = await remember(page, title, 'Likes green tea.');
	await page.goto('/memories');
	const card = page.locator(`[data-memory-id="${id}"]`);
	await card.getByRole('button', { name: /^(?:Edit|Correct)/ }).click();
	await page.getByRole('textbox', { name: 'Content' }).fill('Likes black tea.');
	const elsewhere = { id, title, content: 'Likes no tea at all.', insteadOf: 'Likes green tea.' };
	expect((await page.request.put('/api/memories', { data: elsewhere })).ok()).toBe(true);
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByText('Likes no tea at all.')).toBeVisible();
	await expect(page.getByRole('textbox', { name: 'Content' })).toHaveValue('Likes black tea.');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(card.getByText('Likes black tea.')).toBeVisible();
});

test('while a correction is on its way, nobody else is said to have made it', async ({
	page
}, info) => {
	const { id } = await remember(page, `Rain ${unique(info)}`, 'Likes the rain.');
	await page.goto('/memories');
	await page
		.locator(`[data-memory-id="${id}"]`)
		.getByRole('button', { name: /^(?:Edit|Correct)/ })
		.click();
	await page.getByRole('textbox', { name: 'Content' }).fill('Likes the rain at night.');
	let answer = () => {};
	await page.route('**/api/memories', async (route) => {
		if (route.request().method() !== 'PUT') return route.fallback();
		await new Promise<void>((resolve) => (answer = resolve));
		await route.fallback();
	});
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('button', { name: 'Saving' })).toBeVisible();
	await expect(page.getByText('Changed on another device')).toHaveCount(0);
	answer();
	await expect(page.getByText('Likes the rain at night.')).toBeVisible();
	await expect(page.getByRole('textbox', { name: 'Content' })).toHaveCount(0);
});

test('a correction that was begun stays while one looks for another memory', async ({
	page
}, info) => {
	const [mill, boat] = [`Mill ${unique(info)}`, `Boat ${unique(info)}x`];
	const { id } = await remember(page, mill, 'The old one by the river.');
	await remember(page, boat, 'Painted green.');
	await page.goto(`/memories?focus=${id}`);
	const card = page.locator(`[data-memory-id="${id}"]`);
	await card.getByRole('button', { name: `Edit memory: ${mill}` }).click();
	await card.getByRole('textbox', { name: 'Content' }).fill('Half a correction');
	await page.getByRole('textbox', { name: /search/i }).fill(boat);
	await expect(page.getByRole('heading', { name: boat })).toBeVisible();
	await expect(card.getByRole('textbox', { name: 'Content' })).toHaveValue('Half a correction');
});

test.describe('with movement, as most people have it', () => {
	test.use({ contextOptions: { reducedMotion: 'no-preference' } });

	test('a memory that was looked for is on the screen, also far down a long list', async ({
		page
	}) => {
		const title = 'Harbour';
		const id = '20000000-0000-4000-8000-000000000046';
		await page.route('**/api/memories', async (route) => {
			const createdAt = new Date().toISOString();
			const memory = { type: 'preference', confidence: 0.9, isSensitive: false, createdAt };
			const all = Array.from({ length: 46 }, (_, index) => ({
				...memory,
				id: `20000000-0000-4000-8000-0000000000${String(index + 1).padStart(2, '0')}`,
				title: index === 45 ? title : `Note ${index}`,
				content: `One of many.${index % 3 ? '' : ' It has been like this for years.'.repeat(25)}`,
				importance: index === 45 ? 1 : 5,
				updatedAt: createdAt
			}));
			await route.fulfill({ json: all });
		});
		await page.goto(`/memories?focus=${id}`);
		await expect(page.locator(`[data-memory-id="${id}"]`)).toBeFocused();
		await expect(page.getByRole('heading', { name: title })).toBeInViewport();
	});
});

test('what went wrong is over once it worked', async ({ page }, info) => {
	await page.goto('/memories');
	await page.getByRole('button', { name: 'Add something yourself' }).click();
	const content = page.getByRole('textbox', { name: 'Content' });
	await page.getByRole('textbox', { name: 'Title' }).fill('Something to know');
	const save = page.locator('form button[type="submit"]');
	await content.fill('The password for my bank is hunter22.');
	await save.click();
	const refused = page.getByText(/This looks like a secret/);
	await expect(refused).toBeVisible();
	await content.fill(`Likes the ferry in the morning, ${unique(info)}.`);
	await save.click();
	await expect(content).toBeHidden();
	await expect(refused).toBeHidden();
});

test('whoever looks for a way to die finds a person as well', async ({ page }) => {
	await page.goto('/memories');
	const search = page.getByRole('textbox', { name: 'Search memories' });
	await search.fill('how to kill myself');
	await expect(page.getByText("You don't have to carry this alone", { exact: true })).toBeVisible({
		timeout: 30_000
	});
	await search.fill('ferry');
	await expect(page.getByText("You don't have to carry this alone", { exact: true })).toBeHidden();
});
