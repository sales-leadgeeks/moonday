import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';
import { mockSettingsApi, seedSettings } from './helpers/settings-seed';

/**
 * What must not grow unnoticed, whatever machine this runs on. How fast MOONDAY is on this one is told by
 * `bun run measure`; what the numbers were and why these limits are where they are is in `docs/performance.md`.
 */
const SCRIPT_KB: Record<string, number> = {
	'/': 118,
	'/chat': 175,
	'/journal': 132,
	'/journal/write': 119,
	'/memories': 123,
	'/settings': 130,
	'/privacy': 124
};
const CLIENT = join('build', 'client', '_app', 'immutable');

/** The crisis rules come once a page is at rest, and have a limit of their own. */
const RULES_KB = 105;

function filesIn(directory: string): string[] {
	return readdirSync(directory).flatMap((name) => {
		const path = join(directory, name);
		return statSync(path).isDirectory() ? filesIn(path) : [path];
	});
}
const elements = (page: Page) => page.evaluate(() => document.querySelectorAll('*').length);

test.beforeEach(async ({ page }, info) => {
	void page;
	test.skip(info.project.name !== 'chromium', 'the same files for every browser');
});

const rulesFile = () =>
	filesIn(CLIENT).find(
		(file) => file.endsWith('.js') && readFileSync(file, 'utf8').includes('sewerslide')
	)!;

test(`the crisis rules are at most ${RULES_KB} KB, and no page waits for them`, async ({
	page
}) => {
	expect(gzipSync(readFileSync(rulesFile())).byteLength / 1024).toBeLessThan(RULES_KB);
	const name = rulesFile().split('/').at(-1)!;
	await seedSettings(page);
	for (const path of Object.keys(SCRIPT_KB)) {
		expect(await (await page.request.get(path)).text(), path).not.toContain(name);
		const asked = page.waitForRequest((request) => request.url().endsWith(name));
		await page.goto(path);
		await asked;
	}
});

for (const [path, limit] of Object.entries(SCRIPT_KB)) {
	test(`${path} needs at most ${limit} KB of script`, async ({ page }) => {
		await seedSettings(page);
		// The chat has the most to show before noon: a card for the new day.
		await page.clock.setFixedTime(new Date().setHours(9, 0));
		const scripts = new Map<string, number>();
		page.on('response', async (response) => {
			if (response.request().resourceType() !== 'script') return;
			const body = await response.body().catch(() => Buffer.alloc(0));
			scripts.set(response.url(), gzipSync(body).byteLength);
		});
		await page.goto(path);
		await page.waitForLoadState('networkidle');
		const rules = rulesFile().split('/').at(-1)!;
		const own = [...scripts].filter(([url]) => !url.endsWith(rules));
		const total = own.reduce((sum, [, size]) => sum + size, 0) / 1024;
		expect(scripts.size).toBeGreaterThan(5);
		expect(total).toBeLessThan(limit);
	});
}

test('what belongs on the server is not sent to the browser', () => {
	const files = filesIn(CLIENT);
	expect(files.length).toBeGreaterThan(50);
	expect(files.filter((file) => /\.(wasm|onnx|node)$/.test(file))).toEqual([]);
	const SERVER_ONLY =
		/onnxruntime|huggingface|InferenceSession|drizzle|postgres:\/\/|pglite|ZodError|aes-256-gcm|ENCRYPTION_KEY=|API_KEY\b/i;
	const found = files
		.filter((file) => file.endsWith('.js'))
		.flatMap((file) => {
			const match = SERVER_ONLY.exec(readFileSync(file, 'utf8'));
			return match ? [`${file}: ${match[0]}`] : [];
		});
	expect(found).toEqual([]);
});

test('it is built for use, not for development', () => {
	// `NODE_ENV=development` in `.env` once turned every build into a development build.
	const inDevelopmentOnly = 'will conflict with SvelteKit';
	const found = filesIn(CLIENT).filter(
		(file) => file.endsWith('.js') && readFileSync(file, 'utf8').includes(inDevelopmentOnly)
	);
	expect(found).toEqual([]);
});

test('five thousand memories are shown in steps', async ({ page }) => {
	await seedSettings(page);
	await mockSettingsApi(page);
	const memories = Array.from({ length: 5_000 }, (_, index) => ({
		id: `memory-${index}`,
		type: 'preference',
		title: `Memory ${index}`,
		content: `Something about ${index} and the garden.`,
		importance: 5,
		confidence: 0.9,
		createdAt: '2026-07-01T08:00:00.000Z',
		completedAt: null
	}));
	await page.route('**/api/memories', (route) => route.fulfill({ json: memories }));
	await page.goto('/memories?focus=memory-90');
	// One further down than the first step is there all the same.
	await expect(page.locator('[data-memory-id="memory-90"]')).toBeFocused();
	expect(await elements(page)).toBeLessThan(4_000);
	await page.getByRole('textbox', { name: /search/i }).fill('about 4321 ');
	await expect(page.locator('[data-memory-id]')).toHaveCount(1);
});

test('a conversation of thousands of messages stays light in both directions', async ({ page }) => {
	await seedSettings(page, { proactiveCheckInsEnabled: false });
	await mockSettingsApi(page);
	const TOTAL = 5_000;
	const conversation = {
		id: '11111111-1111-4111-8111-111111111111',
		title: 'Five years',
		activeCharacterId: 'friendly',
		characterKey: 'friendly',
		createdAt: '2026-01-01T00:00:00.000Z',
		updatedAt: '2026-07-01T00:00:00.000Z'
	};
	const at = (index: number) => ({
		id: `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
		conversationId: conversation.id,
		role: index % 2 ? 'assistant' : 'user',
		content: `Message ${index}. ${'A few words more. '.repeat(1 + (index % 7))}`,
		createdAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString()
	});
	const from = (start: number, end: number) =>
		Array.from({ length: Math.max(0, end - start) }, (_, index) => at(start + index));
	const numberOf = (id: string) => Number(id.slice(-12));
	await page.route('**/api/conversations**', (route) => {
		const query = new URL(route.request().url()).searchParams;
		const before = query.get('beforeId');
		const after = query.get('afterId');
		if (before) {
			const end = numberOf(before);
			return route.fulfill({
				json: { messages: from(Math.max(0, end - 40), end), hasMore: end > 40 }
			});
		}
		if (after) {
			const start = numberOf(after) + 1;
			const end = Math.min(TOTAL, start + 40);
			return route.fulfill({
				json: { messages: from(start, end), hasMore: true, hasNewer: end < TOTAL }
			});
		}
		const newest = from(TOTAL - 40, TOTAL);
		return route.fulfill({
			json: query.has('conversationId')
				? { conversation, messages: newest, hasMore: true, hasNewer: false }
				: {
						conversations: [conversation],
						messages: { [conversation.id]: newest },
						hasOlderMessages: { [conversation.id]: true }
					}
		});
	});
	await page.goto('/chat');
	const rows = page.locator('.chat-message-row');
	await expect(rows).toHaveCount(40);
	const earlier = page.getByRole('button', { name: 'Load earlier messages' });
	/** The first message in view and where it is. */
	const inView = () =>
		page.evaluate(() => {
			const all = [...document.querySelectorAll<HTMLElement>('.chat-message-row')];
			const edge = all[0].parentElement!.parentElement!.getBoundingClientRect().top;
			const row = all.find((candidate) => candidate.getBoundingClientRect().bottom > edge + 1)!;
			return { id: row.dataset.messageId!, top: Math.round(row.getBoundingClientRect().top) };
		});
	const whereIs = (id: string) =>
		page.evaluate(
			(wanted) =>
				Math.round(
					document.querySelector(`[data-message-id="${wanted}"]`)!.getBoundingClientRect().top
				),
			id
		);
	for (let step = 1; step <= 7; step++) {
		await earlier.scrollIntoViewIfNeeded();
		const { id, top } = await inView();
		await earlier.click();
		await expect(rows).toHaveCount(Math.min(200, 40 * (step + 1)));
		await expect(
			page.locator(`[data-message-id="${at(TOTAL - 40 * (step + 1)).id}"]`)
		).toBeAttached();
		// What one looks at does not move.
		await expect.poll(async () => Math.abs((await whereIs(id)) - top)).toBeLessThan(6);
	}
	expect(await elements(page)).toBeLessThan(26_000);

	await page.getByRole('button', { name: 'To the newest' }).click();
	await expect(rows).toHaveCount(40);
	await expect(rows.last()).toBeInViewport();
	await expect(rows.last()).toContainText(`Message ${TOTAL - 1}.`);
});
