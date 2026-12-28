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
	await expect(page.getByRole('alert')).toContainText('only in this browser');

	await page.getByRole('main').getByRole('link', { name: 'Journal' }).click();
	const question = page.getByRole('alertdialog', { name: 'Leave before it is saved?' });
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

test('an entry with a title and nothing in it is not finished', async ({ page }) => {
	await page.goto('/journal/write');
	await expect(page.getByText('Saves by itself while you write.')).toBeVisible();
	const title = page.getByRole('textbox', { name: 'Title, if you like' });
	await title.fill('Only a name for it');
	const refused = page.waitForResponse((response) => response.status() === 400);
	await page.getByRole('button', { name: 'Done', exact: true }).click();
	await refused;
	const kept = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
	await expect.poll(kept).not.toMatch(/isDraft[\\"]*:false/);
	await expect(title).toHaveValue('Only a name for it');
	await expect(page).toHaveURL(/\/journal\/write/);
});

test('words that could not be saved wait in the journal of this browser', async ({
	page
}, info) => {
	const text = `Kept while nobody answered ${unique(info)}`;
	await page.goto('/journal/write');
	await expect(words(page)).toBeVisible();
	await page.route('**/api/journal/entries', (route) =>
		route.request().method() === 'POST' ? route.abort() : route.continue()
	);
	await words(page).fill(text);
	await expect(page.getByRole('alert')).toContainText('only in this browser');
	await page.getByRole('link', { name: 'Journal' }).first().click();
	const question = page.getByRole('alertdialog', { name: 'Leave before it is saved?' });
	await question.getByRole('button', { name: 'Leave' }).click();

	await expect(page).toHaveURL(/\/journal$/);
	const waiting = page.getByRole('region', { name: 'Not finished yet' });
	await expect(waiting.getByText('only in this browser so far')).toBeVisible();
	await page.unroute('**/api/journal/entries');
	await waiting.getByText(text).click();
	await expect(words(page)).toHaveValue(text);
	await expect(page.getByText('Saved.', { exact: true })).toBeVisible();
});

test('words written without a connection are there again as soon as the entry can be loaded', async ({
	page
}, info) => {
	const begun = `Before the tunnel ${unique(info)}`;
	await page.goto('/journal/write');
	await words(page).fill(begun);
	await expect(page.getByText('Saved.', { exact: true })).toBeVisible();
	const address = page.url();
	await page.route('**/api/journal/entries**', (route) => route.abort());
	await page.route('**/api/journal/entries/**', (route) => route.abort());
	await words(page).fill(`${begun}, and in the middle of it.`);
	await expect(page.getByRole('alert')).toContainText('only in this browser');
	await page.getByRole('main').getByRole('link', { name: 'Journal' }).click();
	const question = page.getByRole('alertdialog', { name: 'Leave before it is saved?' });
	await question.getByRole('button', { name: 'Leave' }).click();

	// Exactly where the question said they are, while there is still no connection.
	await page.getByRole('region', { name: 'Not finished yet' }).getByText(begun).click();
	await expect(page.getByText('Your entry could not be loaded.')).toBeVisible();
	await page.unroute('**/api/journal/entries**');
	await page.unroute('**/api/journal/entries/**');
	// It tries by itself, or somebody asks for it.
	await expect(words(page)).toHaveValue(`${begun}, and in the middle of it.`, { timeout: 20_000 });
	await expect
		.poll(async () => {
			const id = address.split('/').at(-1);
			return (await (await page.request.get(`/api/journal/entries/${id}`)).json()).content;
		})
		.toBe(`${begun}, and in the middle of it.`);
});

test('an entry that was deleted on another device is not the end of what is being written', async ({
	page
}, info) => {
	const text = `First words ${unique(info)}`;
	await page.goto('/journal/write');
	await words(page).fill(text);
	await expect(page).toHaveURL(/\/journal\/write\/[0-9a-f-]{36}$/);
	const first = page.url().split('/').at(-1)!;
	await page.request.delete('/api/journal/entries', { data: { id: first } });

	await words(page).fill(`${text}, and more`);
	await expect(page.getByText('saved as a new one')).toBeVisible();
	await expect(page).not.toHaveURL(new RegExp(first));
	const second = page.url().split('/').at(-1)!;
	const saved = await (await page.request.get(`/api/journal/entries/${second}`)).json();
	expect(saved.content).toBe(`${text}, and more`);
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

test('a blank page left open over night is about the new day', async ({ page }) => {
	await page.clock.install({ time: new Date('2026-05-10T22:00:00') });
	await page.goto('/journal/write');
	const day = page.getByLabel('Day', { exact: true });
	await expect(day).toHaveValue('2026-05-10');
	// What an entry can belong to is of its day as well.
	const asked = page.waitForRequest(/\/api\/journal\/days\/2026-05-11/);
	await page.clock.fastForward('10:00:00');
	await expect(day).toHaveValue('2026-05-11');
	await asked;
	// Nothing says that this day has not come yet.
	await day.fill('2026-05-11');
	await expect(page.getByText('has not come yet')).toBeHidden();
});

test('words written on two devices both survive', async ({ page }, info) => {
	const text = `On the train ${unique(info)}`;
	await page.goto('/journal/write');
	await words(page).fill(text);
	await expect(page).toHaveURL(/\/journal\/write\/[0-9a-f-]{36}$/);
	const id = page.url().split('/').at(-1)!;
	const elsewhere = async (content: string) =>
		expect((await page.request.put('/api/journal/entries', { data: { id, content } })).ok()).toBe(
			true
		);
	const question = page.getByRole('alert').filter({ hasText: 'also changed somewhere else' });

	// The laptop goes on with it while this page is open.
	await elsewhere(`${text}, and three paragraphs at home`);
	await words(page).fill(`${text}, one word`);
	await expect(question).toContainText('and three paragraphs at home');
	await question.getByRole('button', { name: 'Keep both' }).click();
	await expect(words(page)).toHaveValue(
		`${text}, and three paragraphs at home\n\n${text}, one word`
	);
	await expect(page.getByText('Saved.', { exact: true })).toBeVisible();

	// Words that never arrived meet a newer version when the page is opened again.
	await page.route('**/api/journal/entries', (route) => route.abort());
	await words(page).fill(`${text}, lost in a tunnel`);
	await expect(page.getByRole('alert')).toContainText('only in this browser');
	await page.goto('about:blank');
	await page.unroute('**/api/journal/entries');
	await elsewhere(`${text}, finished at home`);
	await page.goto(`/journal/write/${id}`);
	await expect(question).toContainText('finished at home');
	await expect(words(page)).toHaveValue(`${text}, lost in a tunnel`);
	await question.getByRole('button', { name: 'Only the other one' }).click();
	await expect(words(page)).toHaveValue(`${text}, finished at home`);
	await page.reload();
	await expect(words(page)).toHaveValue(`${text}, finished at home`);
	await expect(question).toBeHidden();
});

test('an entry survives a closed page while the server does not answer, and is there once', async ({
	page
}, info) => {
	const text = `Nobody answers ${unique(info)}`;
	await page.goto('/journal/write');
	await expect(page.getByText('Saves by itself while you write.')).toBeVisible();
	// It arrives, but the answer never comes back.
	await page.route('**/api/journal/entries', async (route) => {
		await route.fetch();
	});
	const sent = page.waitForRequest('**/api/journal/entries');
	await words(page).fill(text);
	await sent;
	await page.goto('about:blank');
	await page.unroute('**/api/journal/entries');
	await page.goto('/journal/write');
	await expect(words(page)).toHaveValue(text);
	await expect(page.getByText('Saved.', { exact: true })).toBeVisible();
	const entries = (await (await page.request.get('/api/journal/entries')).json()) as {
		content: string;
	}[];
	expect(entries.filter(({ content }) => content === text)).toHaveLength(1);
});

test('"Write" always begins an empty page, and going back goes back', async ({ page }, info) => {
	const text = `The first one ${unique(info)}`;
	await page.goto('/journal');
	await page.getByRole('link', { name: 'Write', exact: true }).first().click();
	await words(page).fill(text);
	await expect(page).toHaveURL(/\/journal\/write\/[0-9a-f-]{36}$/);
	await page.keyboard.press('Control+k');
	await page.getByRole('dialog').getByRole('combobox').fill('write');
	await page
		.getByRole('option', { name: /^Write/ })
		.first()
		.click();
	await expect(page).toHaveURL(/\/journal\/write$/);
	await expect(words(page)).toHaveValue('');

	await words(page).fill(`${text}, and a second`);
	await page.goBack();
	await expect(page).toHaveURL(/\/journal\/write\/[0-9a-f-]{36}$/);
	await expect(words(page)).toHaveValue(text);
	await page.goBack();
	await expect(page).toHaveURL(/\/journal$/);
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

test('a week with the darkest words shows the way to a person, whatever was written about it before', async ({
	page
}) => {
	const reflection = {
		id: '10000000-0000-4000-8000-000000000001',
		weekStart: '2026-07-20',
		summary: 'Average mood 3.5 from four check-ins.',
		whatHelped: 'Walks in the evening.',
		whatFeltHeavy: 'Little stress.',
		suggestedFocus: 'Another walk.',
		correction: null,
		status: 'active'
	};
	const heavy = 'Something you noted this week sounded very heavy.';
	const draft = { ...reflection, whatFeltHeavy: heavy, suggestedFocus: 'See findahelpline.com.' };
	const week = { weekStart: '2026-07-20', timeline: { isDark: true }, emotionSummary: null, draft };
	for (const written of [null, reflection, { ...draft }]) {
		await page.unroute('**/api/journal/weekly?**').catch(() => {});
		await page.route('**/api/journal/weekly?**', (route) =>
			route.fulfill({ json: { ...week, reflection: written } })
		);
		await page.goto('/journal');
		// Once, not twice.
		await expect(page.getByText(heavy)).toHaveCount(1);
		await expect(page.getByText('findahelpline.com')).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Emotional weather this week' })).toHaveCount(0);
	}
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

test('a date that is typed is the date that is stored', async ({ page }) => {
	await page.goto('/journal/write');
	await words(page).fill(`Typed on a keyboard ${Date.now()}`);
	const day = page.getByLabel('Day', { exact: true });
	await day.focus();
	await page.keyboard.type('03052026');
	await expect(day).toHaveValue('2026-03-05');
	await words(page).focus();
	await expect(day).toHaveValue('2026-03-05');
	// Nonsense changes nothing.
	await day.focus();
	await page.keyboard.type('01020020');
	await words(page).focus();
	await expect(day).toHaveValue('2026-03-05');
	await page.getByRole('button', { name: 'Done' }).click();
	await expect(page).toHaveURL(/\/journal\/day\/2026-03-05$/);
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
	await expect(page).toHaveURL(new RegExp(`/journal/day/${day}$`));
	await expect(page.getByRole('article').filter({ hasText: 'Old rain' }).first()).toBeVisible();
	// Whoever looks through a month comes back to it, not to this one.
	await page.goBack();
	await expect(cell).toBeVisible();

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

test('entries from long ago, and drafts among them, can still be reached', async ({ page }) => {
	const entry = (index: number, isDraft = false) => ({
		id: `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
		kind: 'free',
		day: new Date(Date.UTC(2026, 5, 1) - index * 86_400_000).toISOString().slice(0, 10),
		title: `${isDraft ? 'Draft' : 'Entry'} ${index}`,
		content: 'Words.',
		isDraft,
		mood: null,
		conversation: null,
		createdAt: '2026-01-01T00:00:00.000Z',
		updatedAt: '2026-01-01T00:00:00.000Z'
	});
	const all = Array.from({ length: 130 }, (_, index) => entry(index));
	await page.route('**/api/journal/entries?*', (route) => {
		const query = new URL(route.request().url()).searchParams;
		if (query.get('drafts') === 'true') return route.fulfill({ json: [entry(900, true)] });
		const to = query.get('to');
		return route.fulfill({ json: all.filter(({ day }) => !to || day <= to).slice(0, 100) });
	});
	await page.goto('/journal');
	await expect(page.getByRole('link', { name: /Draft 900/ })).toBeVisible();
	const more = page.getByRole('button', { name: 'Show more' });
	for (let step = 1; step < 13; step++) await more.click();
	await expect(page.getByText('Entry 129')).toBeVisible();
	await expect(more).toBeHidden();
});

test('the overview does not hold up the darkest words of what is not finished', async ({
	page
}) => {
	const draft = (id: number, title: string | null, content: string) => ({
		id: `00000000-0000-4000-8000-${String(id).padStart(12, '0')}`,
		kind: 'free',
		day: '2026-03-14',
		title,
		content,
		isDraft: true,
		mood: null,
		conversation: null,
		createdAt: '2026-01-01T00:00:00.000Z',
		updatedAt: '2026-01-01T00:00:00.000Z'
	});
	await page.route('**/api/journal/entries?*', (route) =>
		route.fulfill({
			json: route.request().url().includes('drafts=true')
				? [draft(1, null, 'I want to die'), draft(2, null, 'I want to paint the fence')]
				: []
		})
	);
	await page.goto('/journal');
	const waiting = page.getByRole('region', { name: 'Not finished yet' });
	await expect(waiting.getByRole('link')).toHaveCount(2);
	await expect(waiting.getByText('I want to paint the fence')).toBeVisible();
	await expect(waiting.getByText('I want to die')).toHaveCount(0);
	await expect(waiting.getByRole('link', { name: /March 14|Mar 14/ })).toHaveCount(2);
});

test('in the middle of a very long entry they are, too', async ({ page }) => {
	await page.goto('/journal/write');
	const river = (count: number) =>
		Array.from({ length: count }, (_, at) => `On day ${at} we walked along the river. `).join('');
	await words(page).fill(`${river(300)}I want to kill myself. ${river(300)}`);
	await expect(page.getByRole('note', { name: 'Support options' })).toBeVisible();
});

test('an entry that cannot be loaded just now is not called gone', async ({ page }) => {
	const created = await page.request.post('/api/journal/entries', {
		data: { kind: 'free', day: anEarlierDay(3), content: 'Still there' }
	});
	const { id } = (await created.json()) as { id: string };
	const address = `**/api/journal/entries/${id}`;
	await page.route(address, (route) =>
		route.fulfill({ status: 429, json: { error: { code: 'RATE_LIMITED', message: 'Slow down.' } } })
	);
	await page.goto(`/journal/write/${id}`);
	const again = page.getByRole('button', { name: 'Try again' });
	await expect(again).toBeVisible();
	await page.unroute(address);
	await again.click();
	await expect(words(page)).toHaveValue('Still there');
});

test('a note begun on Home is still open there after a look at the journal', async ({ page }) => {
	await page.request.post('/api/mood', { data: { moodLabel: 'calm', moodScore: 2 } });
	await page.goto('/');
	await page.getByRole('button', { name: 'Check in again' }).click();
	await expect(page.locator('main button:focus')).toBeVisible();
	await page.getByRole('button', { name: /detail/i }).click();
	const note = page.getByRole('textbox').first();
	await note.fill('Half a sentence about today');
	await page.getByRole('link', { name: 'Journal' }).filter({ visible: true }).first().click();
	await expect(page).toHaveURL(/\/journal$/);
	// Closing the page would lose it, so the browser asks, also here.
	expect(
		await page.evaluate(() => {
			const event = new Event('beforeunload', { cancelable: true });
			window.dispatchEvent(event);
			return event.defaultPrevented;
		})
	).toBe(true);
	await page.goBack();
	await expect(note).toHaveValue('Half a sentence about today');
});
