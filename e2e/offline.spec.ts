import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { Door } from './helpers/door';
import { composer, lastBubble, send } from './helpers/live-chat';
import { seedSettings } from './helpers/settings-seed';

/** MOONDAY as an installed app, and a server that really goes away and comes back. */
test.use({ serviceWorkers: 'allow' });

let door: Door;
test.beforeEach(async ({ baseURL }) => {
	door = new Door(Number(new URL(baseURL!).port));
	await door.open();
});
test.afterEach(() => door.shut());

async function openInstalled(page: Page, path: string) {
	await seedSettings(page, { proactiveCheckInsEnabled: false, localEmergencyNumber: '112' });
	await page.goto(`${door.url}${path}`);
	await page.evaluate(async () => {
		await navigator.serviceWorker.ready;
		if (navigator.serviceWorker.controller) return;
		await new Promise((resolve) =>
			navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true })
		);
	});
}
const banner = (page: Page) => page.getByText('MOONDAY cannot be reached right now.');
const kept = (page: Page) => page.evaluate(() => localStorage.getItem('moonday_kept'));

test('without a server it opens, says whom to call, and takes down a thought', async ({ page }) => {
	await openInstalled(page, '/memories');
	await door.shut();
	await page.reload();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('MOONDAY cannot be reached');
	await expect(page.getByRole('link', { name: 'Call 112' })).toHaveAttribute('href', 'tel:112');
	// Room for a thumb: elsewhere there are three numbers below each other.
	const { height } = (await page.getByRole('link', { name: 'Call 112' }).boundingBox())!;
	expect(height).toBeGreaterThanOrEqual(40);
	await expect(page.getByRole('link', { name: /findahelpline\.com/ })).toBeVisible();
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations.map(({ id }) => id)).toEqual([]);

	await page
		.getByRole('textbox', { name: 'If you want to write something down already' })
		.fill('The dream about the harbour');
	await door.open();
	// Nobody is pulled out of a sentence: it waits to be opened.
	await expect(page.getByRole('status')).toContainText('MOONDAY is back', { timeout: 15_000 });
	await page.getByRole('button', { name: 'Open MOONDAY' }).click();
	await expect(page).toHaveURL(/\/chat/);
	await expect(composer(page)).toHaveValue('The dream about the harbour');
	// It is only written down, not sent.
	await expect(page.getByText('The dream about the harbour', { exact: true })).toHaveCount(0);
});

test('it offers no place to write that signing in would empty again', async ({ page }) => {
	await openInstalled(page, '/memories');
	const writing = page.getByRole('textbox', {
		name: 'If you want to write something down already'
	});
	// A draft from more than a week ago is not brought back either.
	await page.evaluate(() => {
		const at = Date.now() - 8 * 24 * 60 * 60 * 1000;
		localStorage.setItem('moonday_kept', JSON.stringify({ 'draft/next': { value: 'Old', at } }));
	});
	await door.shut();
	await page.reload();
	await expect(writing).toHaveValue('');
	// As `src/lib/auth/session.ts` leaves it.
	await page.evaluate(() => localStorage.setItem('moonday_signed_out', 'true'));
	await page.reload();
	await expect(page.getByRole('link', { name: 'Call 112' })).toBeVisible();
	await expect(writing).toBeHidden();
});

test('with nothing written it opens MOONDAY by itself', async ({ page }) => {
	await openInstalled(page, '/memories');
	await door.shut();
	await page.reload();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('MOONDAY cannot be reached');
	await door.open();
	await expect(page.getByRole('heading', { name: 'Things worth remembering' })).toBeVisible({
		timeout: 15_000
	});
});

test('what could not be sent survives a closed page, and is sent once, by hand', async ({
	page
}) => {
	await openInstalled(page, '/chat');
	await expect(lastBubble(page)).toBeVisible();
	const words = `Written in a tunnel ${Date.now()}`;
	await door.shut();
	await send(page, words);
	await expect(banner(page)).toBeVisible();
	await expect(lastBubble(page)).toContainText(words);
	await composer(page).fill('And one more thing');

	await door.open();
	await expect(banner(page)).toBeHidden({ timeout: 15_000 });
	await page.reload();
	await expect(lastBubble(page)).toContainText(words);
	await expect(composer(page)).toHaveValue('And one more thing');

	const requests: string[] = [];
	page.on('request', (request) => {
		if (new URL(request.url()).pathname === '/api/chat') requests.push(request.url());
	});
	await lastBubble(page)
		.getByRole('button', { name: /^Send again/ })
		.click();
	await expect(lastBubble(page)).toContainText('What is one small next step');
	expect(requests).toHaveLength(1);
	await expect(page.getByText(words, { exact: true })).toHaveCount(1);
	// Sent words are no longer kept, the ones still being written are.
	expect(await kept(page)).not.toContain(words);
	await composer(page).fill('');
	await expect.poll(() => kept(page)).toBeNull();
});

test('a journal entry written without a server is saved when it is back', async ({ page }) => {
	await openInstalled(page, '/journal/write');
	await expect(page.getByText('Saves by itself while you write.')).toBeVisible();
	await door.shut();
	const words = `Rain on the roof ${Date.now()}`;
	await page.getByRole('textbox', { name: 'Your words' }).fill(words);
	await expect(page.getByRole('alert')).toContainText('only in this browser');
	expect(await kept(page)).toContain(words);

	// The page is gone before the server is back.
	await page.goto('about:blank');
	await door.open();
	await page.goto(`${door.url}/journal/write`);
	await expect(page.getByRole('textbox', { name: 'Your words' })).toHaveValue(words);
	await expect(page.getByText('Saved.', { exact: true })).toBeVisible({ timeout: 10_000 });
	expect(await kept(page)).toBeNull();
});

test('the caches hold the program and nothing of a person', async ({ page }) => {
	const mark = `Zebrafinch${Date.now()}`;
	await openInstalled(page, '/chat');
	await send(page, `My secret is a ${mark}`);
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await page.request.post(`${door.url}/api/memories`, {
		headers: { Origin: door.url },
		data: { type: 'preference', title: mark, content: mark, importance: 5, confidence: 0.9 }
	});
	for (const path of ['/memories', '/journal', '/settings', '/privacy', '/chat']) {
		await page.goto(`${door.url}${path}`);
		await page.waitForLoadState('networkidle');
	}
	const cached = await page.evaluate(async () => {
		const found: Array<{ path: string; type: string; text: string }> = [];
		for (const name of await caches.keys()) {
			const cache = await caches.open(name);
			for (const request of await cache.keys()) {
				const response = (await cache.match(request))!;
				found.push({
					path: new URL(request.url).pathname,
					type: response.headers.get('content-type') ?? '',
					text: await response.text()
				});
			}
		}
		return found;
	});
	expect(cached.length).toBeGreaterThan(20);
	expect(cached.filter(({ path }) => path.startsWith('/api/'))).toEqual([]);
	expect(cached.filter(({ type }) => type.includes('html')).map(({ path }) => path)).toEqual([
		'/offline.html'
	]);
	expect(cached.filter(({ text }) => text.includes(mark))).toEqual([]);
	expect(await kept(page)).toBeNull();
});
