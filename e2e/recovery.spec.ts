import { expect, test, type Page } from '@playwright/test';
import {
	composer,
	lastBubble,
	openNewConversation,
	savedMessages,
	send
} from './helpers/live-chat';
import { seedSettings } from './helpers/settings-seed';

// Failures as the user meets them, against the real API and database.

const roles = async (...args: Parameters<typeof savedMessages>) =>
	(await savedMessages(...args)).map(({ role }) => role);

test('a reply can be stopped, and asked for again without repeating the message', async ({
	page
}) => {
	const conversationId = await openNewConversation(page);
	await send(page, '[[fake:slow=250]] Tell me something long.');

	await expect(lastBubble(page)).toContainText('I hear');
	await page.getByRole('button', { name: 'Stop this reply' }).click();
	await expect(page.getByText('Stopped', { exact: true })).toBeVisible();
	await expect(page.getByRole('alert')).toBeHidden();
	expect(await roles(page, conversationId)).toEqual(['assistant', 'user']);

	// A reload shows only what is stored, and still offers the missing reply. That page cannot know that the last one
	// stopped it, so it looks first whether something is still coming.
	await page.reload();
	await expect(page.getByText('may still be answering')).toBeVisible();
	await page.getByRole('button', { name: 'Get a reply' }).click();
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await expect.poll(() => roles(page, conversationId)).toEqual(['assistant', 'user', 'assistant']);
});

test('retrying after a provider failure does not store the message twice', async ({ page }) => {
	const conversationId = await openNewConversation(page);
	await send(page, '[[fake:error=rate_limit]] Are you there?');
	await expect(page.getByRole('alert')).toContainText('rate limit reached');

	await page.getByRole('alert').getByRole('button', { name: 'Retry' }).click();
	await expect(page.getByRole('alert')).toContainText('rate limit reached');
	expect(await roles(page, conversationId)).toEqual(['assistant', 'user']);
});

test('a message written offline stays on screen and is sent once when asked', async ({
	page,
	context
}) => {
	const conversationId = await openNewConversation(page);
	await context.setOffline(true);
	await send(page, 'Written on the train.');
	await expect(page.getByText('Not sent', { exact: true })).toBeVisible();
	await expect(page.getByRole('alert')).toContainText('Your message is kept here');
	// The greeting above it answers nobody.
	await expect(page.getByRole('button', { name: 'Regenerate' })).toBeHidden();

	await context.setOffline(false);
	await page.getByRole('button', { name: 'Send again: this message' }).click();
	await expect(lastBubble(page)).toContainText('Written on the train.');
	await expect(page.getByText('Not sent', { exact: true })).toBeHidden();
	await expect.poll(() => roles(page, conversationId)).toEqual(['assistant', 'user', 'assistant']);
});

test('sending many times sends one message', async ({ page, isMobile }) => {
	const conversationId = await openNewConversation(page);
	if (isMobile) {
		// The keyboard of a phone has no Shift+Enter, so there it begins a new line.
		await composer(page).fill('[[fake:slow=40]] Only once.');
		await composer(page).press('Enter');
		await expect(composer(page)).toHaveValue('[[fake:slow=40]] Only once.\n');
		const button = page.getByRole('button', { name: 'Send message' });
		await button.evaluate((element: HTMLElement) => {
			for (let press = 0; press < 5; press++) element.click();
		});
	} else {
		await composer(page).fill('[[fake:slow=40]] Only once.');
		for (let press = 0; press < 5; press++) await composer(page).press('Enter');
	}
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await expect.poll(() => roles(page, conversationId)).toEqual(['assistant', 'user', 'assistant']);
});

test('a second tab shows what the first one wrote', async ({ page, context }) => {
	const conversationId = await openNewConversation(page);
	const second = await context.newPage();
	await second.goto(`/chat?conversation=${conversationId}`);
	await expect(lastBubble(second)).toBeVisible();

	await send(page, 'Written in the first tab.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await expect(lastBubble(second)).toContainText('You wrote: "Written in the first tab."');

	await send(second, 'Written in the second tab.');
	await expect(lastBubble(page)).toContainText('You wrote: "Written in the second tab."');
	await expect.poll(async () => (await roles(page, conversationId)).length).toBe(5);
});

test('words that are being typed survive what another tab does with the conversation', async ({
	page,
	context
}) => {
	const conversationId = await openNewConversation(page);
	const second = await context.newPage();
	await second.goto(`/chat?conversation=${conversationId}`);
	await expect(lastBubble(second)).toBeVisible();
	await second.waitForLoadState('networkidle');

	const said = `From the other tab, ${conversationId}.`;
	await composer(page).fill('Not finished yet');
	await send(second, said);
	await expect(lastBubble(second)).toContainText('What is one small next step');
	await page.reload();
	await expect(composer(page)).toHaveValue('Not finished yet');

	await page.waitForLoadState('networkidle');
	await second.bringToFront();
	expect(
		await second.evaluate(async (id) => {
			const channel = new BroadcastChannel('moonday-conversations');
			const { status } = await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
			channel.postMessage({ type: 'deleted', id });
			return status;
		}, conversationId)
	).toBeLessThan(300);
	await expect(page.locator('.chat-message-row').last()).not.toContainText(said);
	await expect(composer(page)).toHaveValue('Not finished yet');
});

test('a conversation that began on another device since is found, and shown', async ({
	page,
	browser
}) => {
	const word = `zq${`${Date.now()}`.replace(/\d/g, (digit) => 'bcdfghjklm'[Number(digit)])}`;
	await openNewConversation(page);
	const phone = await (await browser.newContext()).newPage();
	const begunThere = await openNewConversation(phone);
	await send(phone, `The ${word} is on the balcony.`);
	await expect(lastBubble(phone)).toContainText('What is one small next step');
	await phone.context().close();

	await page.keyboard.press('Control+k');
	await page.getByRole('combobox', { name: /find your words/ }).fill(word);
	await page.getByRole('option', { name: new RegExp(`^You · .*The ${word} is`) }).click();
	await expect(page).toHaveURL(new RegExp(`conversation=${begunThere}`));
	await expect(
		page.locator('.chat-message-row', { hasText: `The ${word} is` }).first()
	).toBeVisible();
	await expect(page.getByText('not there any more')).toBeHidden();
});

test('words that never arrived outlive the conversation they were for', async ({
	page,
	context
}) => {
	const conversationId = await openNewConversation(page);
	const text = `Written in the lift, for ${conversationId.slice(0, 8)}.`;
	await page.route('**/api/chat', (route) => route.abort());
	await send(page, text);
	await expect(page.getByText('Not sent', { exact: true })).toBeVisible();
	// On another device: no other tab hears of it.
	expect((await context.request.delete(`/api/conversations/${conversationId}`)).ok()).toBe(true);
	await page.unroute('**/api/chat');
	await page.getByRole('button', { name: 'Send again: this message' }).click();
	await expect(page.getByText('That conversation is not there any more.')).toBeVisible();
	await expect(composer(page)).toHaveValue(text);
	await expect(page).not.toHaveURL(new RegExp(conversationId));
});

test('a link to a conversation that is gone opens another one and says so', async ({ page }) => {
	await openNewConversation(page);
	await page.goto('/chat?conversation=00000000-0000-4000-8000-000000000000');
	await expect(page.getByText('That conversation is not there any more.')).toBeVisible();
	await expect(lastBubble(page)).toBeVisible();
	await expect(page).not.toHaveURL(/00000000-0000/);
});

test('a database that is down is explained, and loading can be tried again', async ({ page }) => {
	await openNewConversation(page);
	const refuse = { code: 'DATABASE_UNAVAILABLE', message: 'MOONDAY cannot reach its database.' };
	await page.route('**/api/conversations', (route) =>
		route.fulfill({ status: 503, json: { error: refuse } })
	);
	await page.reload();
	await expect(page.getByRole('alert')).toContainText('cannot reach its database');

	await page.unroute('**/api/conversations');
	await page.getByRole('alert').getByRole('button', { name: 'Retry' }).click();
	await expect(lastBubble(page)).toBeVisible();
	await expect(page.getByRole('alert')).toBeHidden();
});

const bubble = (page: Page, text: string) =>
	page.locator('.chat-message-row').filter({ hasText: text });

test('changing an old message leaves what came after it alone, unless told otherwise', async ({
	page
}) => {
	const conversationId = await openNewConversation(page);
	await send(page, 'The first thing.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await send(page, 'The second thing.');
	await expect(bubble(page, 'What is one small next step')).toHaveCount(2);
	await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible();

	await bubble(page, 'The first thing.').getByRole('button', { name: 'Edit message' }).click();
	const words = page.getByRole('textbox', { name: 'Edit message' });
	await expect(words).toBeFocused();
	await words.press('Escape');
	await expect(
		bubble(page, 'The first thing.').getByRole('button', { name: 'Edit message' })
	).toBeFocused();
	await page.keyboard.press('Enter');
	await words.fill('The first thing, said better.');
	await expect(page.getByText('Replacing deletes what follows')).toBeVisible();
	await page.getByRole('button', { name: 'Say it in a new conversation' }).click();

	await expect(lastBubble(page)).toContainText('What is one small next step');
	await expect(bubble(page, 'The second thing.')).toHaveCount(0);
	await expect(page).not.toHaveURL(new RegExp(conversationId));
	await expect
		.poll(async () => (await savedMessages(page, conversationId)).map(({ content }) => content))
		.toEqual(expect.arrayContaining(['The first thing.', 'The second thing.']));

	// The other way round, when that is what somebody wants.
	await page.goto(`/chat?conversation=${conversationId}`);
	await bubble(page, 'The first thing.').getByRole('button', { name: 'Edit message' }).click();
	await words.fill('Only this.');
	await page.getByRole('button', { name: 'Replace what follows' }).click();
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await expect.poll(() => roles(page, conversationId)).toEqual(['assistant', 'user', 'assistant']);
	await expect(bubble(page, 'The second thing.')).toHaveCount(0);
});

test('an edit that does not arrive keeps its words, and Retry sends that edit', async ({
	page,
	context
}) => {
	const conversationId = await openNewConversation(page);
	await send(page, 'Before the tunnel.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await page.getByRole('button', { name: 'Edit message' }).click();
	const words = page.getByRole('textbox', { name: 'Edit message' });
	await words.fill('Inside the tunnel.');
	await context.setOffline(true);
	await page.getByRole('button', { name: 'Save', exact: true }).first().click();
	await expect(page.getByRole('alert')).toContainText('Your change is still here');
	await expect(words).toHaveValue('Inside the tunnel.');
	await context.setOffline(false);
	await page.getByRole('alert').getByRole('button', { name: 'Retry' }).click();
	await expect(words).toBeHidden();
	await expect(lastBubble(page)).toContainText('What is one small next step');
	// It is stored a moment after its last word appears.
	await expect
		.poll(() => savedMessages(page, conversationId))
		.toEqual([
			expect.anything(),
			{ role: 'user', content: 'Inside the tunnel.' },
			expect.anything()
		]);
});

test('a message that hangs is still there after the page was closed', async ({ page }) => {
	const id = await openNewConversation(page);
	const words = `Nobody answers ${Date.now()}`;
	await page.route('**/api/chat', () => {});
	const sent = page.waitForRequest('**/api/chat');
	await send(page, words);
	await sent;
	await page.goto('about:blank');
	await page.goto(`/chat?conversation=${id}`);
	await expect(lastBubble(page)).toContainText(words);
	await expect(lastBubble(page)).toContainText('Not sent');

	// It can be changed before it is sent again.
	await page.getByRole('button', { name: 'Change this unsent message' }).click();
	await expect(composer(page)).toHaveValue(words);
	await expect(page.getByText('Not sent', { exact: true })).toBeHidden();
	await composer(page).fill('');
});

test('a reply in one conversation does not act in another', async ({ page }) => {
	const first = await openNewConversation(page);
	await send(page, '[[fake:slow=600]] Take your time.');
	await expect(page.getByRole('button', { name: 'Stop this reply' })).toBeVisible();
	const button = page
		.getByRole('button', { name: 'Start a new conversation' })
		.filter({ visible: true });
	if ((await button.count()) === 0) {
		await page.getByRole('button', { name: 'Open conversation history', exact: true }).click();
	}
	await button.click();
	await expect(page).not.toHaveURL(new RegExp(first));
	await expect(page.getByText('MOONDAY is still answering in another conversation.')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Stop this reply' })).toBeHidden();
	await composer(page).fill('And here?');
	await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled();
	await expect(page.getByRole('button', { name: 'Send message' })).toBeEnabled({ timeout: 30_000 });
	expect((await roles(page, first)).at(-1)).toBe('assistant');

	// The address follows what is open, also back to where it began.
	await page.goBack();
	await page.goForward();
	await composer(page).fill('');
});

test('a message that is too long says so before it is sent', async ({ page }) => {
	await openNewConversation(page);
	await composer(page).fill('a'.repeat(4_600));
	await expect(page.getByText('400 characters left')).toBeVisible();
	await composer(page).fill('a'.repeat(5_200));
	await expect(page.getByText('200 characters too long')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled();
	await composer(page).fill('');
});

test('a profile that could not be saved keeps what was typed', async ({ page }) => {
	await seedSettings(page);
	await page.goto('/settings');
	await page.waitForLoadState('networkidle');
	const about = page.getByRole('textbox', { name: 'Occupation' });
	if (!(await about.isVisible())) await page.getByText('Your profile', { exact: true }).click();
	await about.fill('Lighthouse keeper');
	await page.route('**/settings*', (route) =>
		route.request().method() === 'POST' ? route.abort() : route.fallback()
	);
	const save = page.getByRole('button', { name: 'Save profile' });
	await save.click();
	await expect(page.getByText('What you typed is still here')).toBeVisible();
	await expect(about).toHaveValue('Lighthouse keeper');

	await page.unroute('**/settings*');
	// Every spec shares this profile, so it is not really changed.
	await page.route('**/settings*', (route) =>
		route.request().method() === 'POST'
			? route.fulfill({
					json: { type: 'success', status: 200, data: '[{"success":1},true]' }
				})
			: route.fallback()
	);
	await save.click();
	await expect(page.getByRole('status').getByText('Your profile is saved.')).toBeVisible();

	// What is moved while it is on its way would jump back and still be called saved.
	let arrive = () => {};
	const isLate = new Promise<void>((resolve) => (arrive = resolve));
	await page.route('**/settings*', async (route) => {
		if (route.request().method() === 'POST') await isLate;
		await route.fallback();
	});
	await save.click();
	const styles = page.locator('form', { has: save }).locator('input[type="range"], button');
	for (const control of await styles.all()) await expect(control).toBeDisabled();
	arrive();
	await expect(save).toBeEnabled();
	await expect(page.locator('#warmth')).toBeEnabled();
});

test('a profile cannot be sent before the page is ready, when nobody would take it', async ({
	browser
}, info) => {
	const { baseURL } = info.project.use;
	const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
	const page = await context.newPage();
	await page.goto('/settings');
	await expect(
		page.getByRole('button', { name: 'Save profile', includeHidden: true })
	).toBeDisabled();
	await context.close();
});

test('deleting a conversation leaves the keyboard on the page', async ({ page }) => {
	await openNewConversation(page);
	await send(page, 'Soon forgotten.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	const history = page.getByRole('button', { name: 'Open conversation history', exact: true });
	if (await history.isVisible()) await history.click();
	const remove = page.getByRole('button', { name: /^Delete / }).first();
	await remove.focus();
	await page.keyboard.press('Enter');
	await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
	await expect(page.getByRole('alertdialog')).toBeHidden();
	await expect
		.poll(() => page.evaluate(() => document.activeElement?.tagName ?? 'BODY'))
		.not.toBe('BODY');
});

test('words sent before the conversation is there stay in the field until it is', async ({
	page
}) => {
	await openNewConversation(page);
	let isHere = false;
	await page.route('**/api/conversations*', async (route) => {
		while (!isHere) await new Promise((resolve) => setTimeout(resolve, 50));
		await route.continue();
	});
	await page.goto('/');
	await page.goto('/chat');
	await composer(page).fill('Written in a tunnel.');
	await page.getByRole('button', { name: 'Send message' }).click();
	await expect(page.getByText('sent as soon as the conversation is here')).toBeVisible();
	await expect(composer(page)).toHaveValue('Written in a tunnel.');
	// The page is put away, and nothing is lost.
	await page.goto('about:blank');
	await page.goto('/chat');
	await expect(composer(page)).toHaveValue('Written in a tunnel.');
	await page.getByRole('button', { name: 'Send message' }).click();
	isHere = true;
	await expect(composer(page)).toHaveValue('');
	await expect(lastBubble(page)).toContainText('What is one small next step');
});

test('a double click sends, and does not stop', async ({ page }) => {
	const id = await openNewConversation(page);
	await composer(page).fill('[[fake:slow=40]] Clicked twice.');
	await page.getByRole('button', { name: 'Send message' }).dblclick();
	await expect(lastBubble(page)).toContainText('What is one small next step');
	// Another test may be writing to the conversation that was used last, which is this one.
	const said = async () =>
		(await savedMessages(page, id))
			.map(({ content }) => content)
			.filter((content) => content.includes('Clicked twice.'));
	await expect
		.poll(said)
		.toEqual(['[[fake:slow=40]] Clicked twice.', expect.stringContaining('Clicked twice.')]);
});

test('a reflection that could not be saved is in the journal, also after a reload', async ({
	page
}, info) => {
	await seedSettings(page);
	const words = `A heron by the canal ${info.workerIndex}${Date.now()}`;
	await page.goto('/journal/reflect/gratitude');
	await page.getByRole('textbox').fill(words);
	const next = page.getByRole('button', { name: 'Next' });
	while (await next.isVisible()) await next.click();
	await page.getByRole('button', { name: 'Look back' }).click();
	await page.route('**/api/**', (route) => route.abort());
	await page.getByRole('button', { name: 'Save to my journal' }).click();
	await expect(page.getByText('It could not be saved yet.')).toBeVisible();
	await expect(page.getByText('Leave this page open until it is back')).toBeVisible();

	await page.unrouteAll();
	await page.goto('/journal');
	await page.getByRole('link', { name: /only in this browser so far/ }).click();
	await expect(page.locator('textarea').first()).toHaveValue(new RegExp(words));
	await expect(page.getByText('Saved.', { exact: true })).toBeVisible();
	// Still what it was, and not just any entry.
	const { json } = await page.request.get('/api/journal/entries').then(async (response) => ({
		json: (await response.json()) as Array<{ kind: string; content: string }>
	}));
	expect(json.find(({ content }) => content.includes(words))?.kind).toBe('gratitude');
});

test('a server that has fallen asleep does not hold on to anybody who writes', async ({ page }) => {
	await seedSettings(page);
	await page.goto('/journal/write');
	// It takes the request and never answers.
	await page.route('**/api/journal/entries', () => {});
	await page.locator('textarea').fill('Written while the laptop sleeps');
	await expect(page.getByText('Saving…')).toBeVisible();
	await page.getByRole('link', { name: 'Home' }).first().click();
	const question = page.getByRole('alertdialog');
	await expect(question).toContainText('stay in this browser', { timeout: 10_000 });
	await page.getByRole('button', { name: 'Leave' }).click();
	await expect(page).toHaveURL('/');
});

test('a chosen way of speaking is not lost without a question', async ({ page }) => {
	await seedSettings(page);
	await page.goto('/settings');
	const head = page.getByRole('heading', { name: 'Your profile' });
	await head.scrollIntoViewIfNeeded();
	const preset = page.getByRole('button', { name: /Dryly Witty Observer/ });
	if (!(await preset.isVisible())) await head.click();
	await preset.click();
	await page.getByRole('link', { name: 'Home' }).first().click();
	await expect(page.getByRole('alertdialog')).toContainText('Leave without saving?');
});

test('where the local model is gone, one chooses in the conversation who answers', async ({
	page
}) => {
	const conversationId = await openNewConversation(page);
	const asked = await page.request.post('/api/chat', {
		data: { conversationId, message: 'Only for the machine here.', provider: 'ollama' }
	});
	expect(asked.ok()).toBe(true);
	await page.goto(`/chat?conversation=${conversationId}`);
	const thread = page.locator('#chat-thread');
	await expect(thread.getByText('it is not set up here any more')).toBeVisible();
	await expect(page.getByText('Nobody can answer here yet')).toBeHidden();
	await thread.getByRole('button', { name: /^Groq/ }).click();
	await expect(thread.getByText('it is not set up here any more')).toBeHidden();
	await send(page, 'Go on with somebody else.');
	await expect(page.locator('.chat-message-row').last()).toContainText('Go on with somebody else.');
});

test('a page that could not be opened opens by itself when the server is back', async ({
	page
}) => {
	await seedSettings(page);
	await page.goto('/memories');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	const isAway = /\/(?:api\/|settings\/__data\.json)/;
	await page.route(isAway, (route) => route.abort());
	await page.evaluate(() => (history.pushState({}, ''), undefined));
	const toSettings = page.locator('a[href="/settings"]').first();
	await toSettings.evaluate((link: HTMLAnchorElement) => link.click());
	await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
	await page.unroute(isAway);
	await expect(page.getByRole('heading', { name: 'Tune your MOONDAY' })).toBeVisible({
		timeout: 20_000
	});
});
