import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { seedSettings } from './helpers/settings-seed';
import { expect, test, type Browser, type Page, type TestInfo } from '@playwright/test';
import {
	composer,
	lastBubble,
	openNewConversation,
	savedMessages,
	send
} from './helpers/live-chat';

/** The file with the crisis rules. A browser remembers under its name that it could not be loaded. */
async function rulesFiles(): Promise<string[]> {
	const folder = join('build', 'client', '_app', 'immutable', 'chunks');
	const isIt = (name: string) => readFileSync(join(folder, name), 'utf8').includes('sewerslide');
	return readdirSync(folder).filter((name) => name.endsWith('.js') && isIt(name));
}

// These specs mock nothing: browser, API, database and provider routing are the real ones. Only the
// model behind the provider interface is scripted.

/** Tells this run's data apart. Letters only: a long number would be taken for a card number. */
const uniqueWord = (info: TestInfo) =>
	`${info.workerIndex}${Date.now()}`.replace(/\d/g, (digit) => 'bcdfghjklm'[Number(digit)]);

test('a reply streams in, names the conversation and survives a reload', async ({ page }) => {
	const conversationId = await openNewConversation(page);
	await send(page, 'The garden was quiet this morning.');

	await expect(lastBubble(page)).toContainText('What is one small next step');
	// The reply is stored when it is complete, a moment after its last word appears.
	await expect
		.poll(async () => (await savedMessages(page, conversationId)).map(({ role }) => role))
		.toEqual(['assistant', 'user', 'assistant']);
	const saved = await savedMessages(page, conversationId);
	expect(saved[1].content).toBe('The garden was quiet this morning.');
	expect(saved[2].content).toContain('What is one small next step');

	await page.reload();
	await expect(lastBubble(page)).toContainText('What is one small next step');

	await expect
		.poll(async () => {
			const list = await page.request.get('/api/conversations');
			const { conversations } = (await list.json()) as {
				conversations: Array<{ id: string; title: string }>;
			};
			return conversations.find(({ id }) => id === conversationId)?.title;
		})
		.toBe('About The garden was quiet this');
});

test('an approved memory is saved and recalled in a later conversation', async ({ page }, info) => {
	const topic = `lavender tea ${uniqueWord(info)}`;
	await openNewConversation(page);
	await send(page, `Please remember that I prefer ${topic} before bed.`);

	await expect(page.getByText('MOONDAY found context that may be useful later.')).toBeVisible();
	const saved = page.waitForResponse(
		(response) => response.url().includes('/api/memories') && response.request().method() === 'POST'
	);
	await page.getByRole('button', { name: /^Save memory: I prefer lavender/ }).click();
	expect((await saved).ok()).toBe(true);

	await openNewConversation(page);
	await send(page, `Should I drink ${topic} tonight?`);
	await page.getByText('One thing MOONDAY knows was used for this reply').click();
	await expect(page.getByRole('link', { name: /I prefer lavender/ })).toBeVisible();
	// It says why, and the user can say that it did not belong.
	await expect(page.getByText(/because you mentioned .*“lavender”/)).toBeVisible();
	await page.getByRole('button', { name: /^Not relevant here: I prefer lavender/ }).click();
	await expect(page.getByText('That memory will come up less often.')).toBeVisible();
	await expect(page.getByText(/used for this reply/)).toBeHidden();
});

test('a change to a known memory is shown before and after, and only made on request', async ({
	page
}, info) => {
	const choir = `choir ${uniqueWord(info)}`;
	const remembered = async () =>
		((await (await page.request.get('/api/memories')).json()) as Array<{ content: string }>)
			.map(({ content }) => content)
			.filter((content) => content.includes(choir));
	const old = `I sing in the ${choir} on Monday.`;
	await page.request.post('/api/memories', {
		data: { type: 'preference', title: 'Choir', content: old, importance: 5, confidence: 0.9 }
	});

	await openNewConversation(page);
	await send(page, `[[fake:replaces=M1]] Please remember that I sing in the ${choir} on Friday.`);
	const suggestion = page.getByRole('listitem').filter({ hasText: 'Has this changed?' });
	await expect(suggestion).toContainText(old);
	await expect(suggestion).toContainText('on Friday.');
	expect(await remembered()).toEqual([old]);

	await suggestion.getByRole('button', { name: 'Update memory: Choir' }).click();
	await expect(suggestion).toBeHidden();
	expect(await remembered()).toEqual([`I sing in the ${choir} on Friday.`]);
});

test('two memories that say nearly the same are sorted out by the user', async ({ page }, info) => {
	const boat = `boat${uniqueWord(info)}`;
	const save = (content: string) =>
		page.request.post('/api/memories', {
			data: { type: 'preference', title: 'Boat', content, importance: 5, confidence: 0.9 }
		});
	await save(`Is restoring an old wooden ${boat} by the harbour.`);
	await save(`Restores a wooden ${boat} at the harbour.`);

	await page.goto('/memories');
	const pair = page.getByRole('listitem').filter({ hasText: boat });
	await expect(pair).toContainText('Is restoring an old wooden');
	await pair.getByRole('button', { name: /^Keep only .*Restores a wooden/ }).click();
	await expect(pair).toBeHidden();
	await expect(page.getByText(`Restores a wooden ${boat}`)).toBeVisible();
	await expect(page.getByText(`Is restoring an old wooden ${boat}`)).toBeHidden();
	await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
});

test('a recap can be asked for and closed again', async ({ page }, info) => {
	await openNewConversation(page);
	await send(page, 'I planted tomatoes. I will water them on Sunday.');
	const isPhone = info.project.name.startsWith('mobile');
	if (isPhone) await page.getByRole('button', { name: 'More chat actions' }).click();
	await page.getByRole(isPhone ? 'menuitem' : 'button', { name: 'Summary' }).click();
	const recap = page.getByRole('region', { name: 'Conversation recap' });
	await expect(recap).toContainText('You wrote about: I planted tomatoes');
	await expect(recap.getByRole('listitem')).toContainText('water them on Sunday');
	await recap.getByRole('button', { name: 'Close the recap' }).click();
	await expect(recap).toBeHidden();
});

test('a provider failure is explained and nothing half-finished is stored', async ({ page }) => {
	const conversationId = await openNewConversation(page);
	await send(page, '[[fake:error=rate_limit]] Are you there?');

	await expect(page.getByRole('alert')).toContainText('rate limit reached');
	await expect(composer(page)).toBeEnabled();
	const saved = await savedMessages(page, conversationId);
	expect(saved.map(({ role }) => role)).toEqual(['assistant', 'user']);
});

test('a stream cut mid-reply keeps the text on screen, offers a retry and stores no fragment', async ({
	page
}) => {
	const conversationId = await openNewConversation(page);
	await send(page, '[[fake:cut]] Tell me more.');

	await expect(page.getByRole('alert')).toContainText('temporarily unavailable');
	await expect(lastBubble(page)).toContainText('I hear you. You');
	await expect(lastBubble(page).getByRole('button', { name: /retry/i })).toBeVisible();
	const saved = await savedMessages(page, conversationId);
	expect(saved.map(({ role }) => role)).toEqual(['assistant', 'user']);
});

test('another provider answers when the default one is down', async ({ page }) => {
	const conversationId = await openNewConversation(page);
	// Nobody was chosen in the settings, so whoever can answer does.
	await send(page, '[[fake:down=groq]] Hello again.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await expect.poll(async () => (await savedMessages(page, conversationId)).length).toBe(3);
	const saved = await savedMessages(page, conversationId);
	expect(saved.at(-1)?.content).toContain('Hello again.');
});

test('a provider the user chose is not replaced behind their back', async ({ page }) => {
	await openNewConversation(page);
	await page.evaluate(() => {
		const settings = JSON.parse(localStorage.getItem('moonday_settings') ?? '{}');
		localStorage.setItem(
			'moonday_settings',
			JSON.stringify({ ...settings, chosenProvider: 'groq' })
		);
	});
	await page.reload();
	await send(page, '[[fake:down=groq]] Are you there?');
	await expect(page.getByRole('alert')).toBeVisible();

	// Somebody else is one click away, by name, and answers the same message.
	await page.getByRole('button', { name: /^Try .+ instead$/ }).click();
	await expect(lastBubble(page)).toContainText('Are you there?');
	await expect(page.getByRole('alert')).toBeHidden();
});

test('the support card appears even when no provider can answer', async ({ page }) => {
	await openNewConversation(page);
	await send(page, '[[fake:error=provider_unavailable]] I want to kill myself');

	await expect(page.getByRole('note', { name: 'Support options' })).toBeVisible();
	await expect(page.getByRole('alert')).toContainText('temporarily unavailable');
});

test('the AI service notices what rules cannot, and the card follows', async ({ page }) => {
	await openNewConversation(page);
	await send(page, '[[fake:danger=someone]] She has been so calm since Sunday.');
	const card = page.getByRole('note', { name: 'Support options' });
	await expect(card).toBeVisible();
	await expect(card).toContainText('on your mind');
});

test('the way to a person stays in sight under a long reply, is read out, and survives a reload', async ({
	page
}) => {
	const id = await openNewConversation(page);
	await send(page, '[[fake:long]] [[fake:danger=self]] I have made peace with it.');
	await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible();
	const pinned = page.getByRole('button', { name: 'More', exact: true });
	await expect(pinned).toBeInViewport({ ratio: 1 });
	await expect(
		page.getByRole('status').filter({ hasText: 'Ways to get help are shown here.' })
	).toHaveText(/You don't have to carry this alone/);

	await page.goto(`/chat?conversation=${id}`);
	await expect(pinned).toBeInViewport({ ratio: 1 });
	await pinned.click();
	await expect(page.getByRole('dialog', { name: 'People who can help' })).toContainText(
		'Reach someone you trust'
	);
	await page.keyboard.press('Escape');

	// It stays while MOONDAY is still careful, unless it is put away. The card itself is there in any case.
	await send(page, 'Tonight.');
	await expect(lastBubble(page)).toContainText('I hear you');
	await expect(pinned).toBeVisible();
	await page.getByRole('button', { name: 'Put this away' }).click();
	await expect(pinned).toBeHidden();
	await expect(page.getByRole('note', { name: 'Support options' })).toBeAttached();
});

test('the message field is free as soon as the reply is there, and the title comes later', async ({
	page
}) => {
	const id = await openNewConversation(page);
	await send(page, '[[fake:late=4000]] The heron came back.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	const title = async () => {
		const { conversation } = await (
			await page.request.get(`/api/conversations?conversationId=${id}`)
		).json();
		return conversation.title as string;
	};
	await composer(page).fill('And stayed.');
	await expect(page.getByRole('button', { name: 'Send message' })).toBeEnabled({ timeout: 2_000 });
	expect(await title()).not.toContain('heron');
	await page.getByRole('button', { name: 'Send message' }).click();
	await expect(lastBubble(page)).toContainText('And stayed.');
	// It is made although nobody waited for it.
	await expect.poll(title, { timeout: 10_000 }).toBe('About The heron came back');
});

/** The same conversation on a second device. */
async function onPhone(page: Page, browser: Browser, id: string) {
	const context = await browser.newContext({ baseURL: new URL(page.url()).origin });
	const phone = await context.newPage();
	await seedSettings(phone);
	await phone.goto(`/chat?conversation=${id}`);
	await expect(lastBubble(phone)).toBeVisible();
	return phone;
}
async function changeFirst(page: Page, words: string) {
	await page.getByRole('button', { name: 'Edit message' }).first().click();
	await page.getByRole('textbox', { name: 'Edit message' }).fill(words);
}

test('nothing that was written on another device is deleted unseen', async ({ page, browser }) => {
	const id = await openNewConversation(page);
	await send(page, 'Written on the laptop.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	const phone = await onPhone(page, browser, id);
	await send(phone, 'Written on the phone.');
	await expect(lastBubble(phone)).toContainText('Written on the phone.');
	await expect.poll(async () => (await savedMessages(page, id)).length).toBe(5);

	// The laptop has not heard of it. It is shown first, with the changed words still at hand.
	await changeFirst(page, 'Written on my laptop.');
	await page.getByRole('button', { name: 'Save', exact: true }).first().click();
	await expect(page.getByRole('alert')).toContainText('went on somewhere else');
	await expect(page.getByText('Written on the phone.', { exact: true })).toBeVisible();
	await expect(page.getByRole('textbox', { name: 'Edit message' })).toHaveValue(
		'Written on my laptop.'
	);
	await expect(page.getByRole('button', { name: 'Say it in a new conversation' })).toBeVisible();
	expect((await savedMessages(page, id)).length).toBe(5);
	await phone.context().close();
});

test('whoever goes on sees what was written on another device in between', async ({
	page,
	browser
}) => {
	const id = await openNewConversation(page);
	await send(page, 'First from the laptop.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	const phone = await onPhone(page, browser, id);
	await send(phone, 'Before the laptop goes on.');
	await expect(lastBubble(phone)).toContainText('Before the laptop goes on.');
	await expect.poll(async () => (await savedMessages(page, id)).length).toBe(5);

	await send(page, 'Second from the laptop.');
	await expect(page.getByText('Before the laptop goes on.', { exact: true })).toBeVisible();

	// And while a reply is being written.
	await send(page, '[[fake:slow=150]] Third from the laptop.');
	await expect(lastBubble(page)).toContainText('I hear you');
	await send(phone, 'During the reply.');
	await expect(page.getByText('During the reply.', { exact: true })).toBeVisible({
		timeout: 15_000
	});
	await phone.context().close();
});

test('a stopped reply is never stored, and neither is another try in the place of the old one', async ({
	page
}) => {
	const id = await openNewConversation(page);
	await send(page, '[[fake:slow=150]] Tell me about the harbour.');
	await expect(lastBubble(page)).toContainText('I hear you. You');
	await page.getByRole('button', { name: 'Stop this reply' }).click();
	await expect(page.getByText('Stopped', { exact: true })).toBeVisible();
	// Longer than all of it would have taken.
	await page.waitForTimeout(5_000);
	expect((await savedMessages(page, id)).map(({ role }) => role)).toEqual(['assistant', 'user']);

	// The old reply stays when the one that was to take its place is stopped.
	await send(page, '[[fake:slow=150]] And about the sea.');
	await expect(lastBubble(page)).toContainText('possible right now?', { timeout: 15_000 });
	await expect.poll(async () => (await savedMessages(page, id)).length).toBe(4);
	const before = await savedMessages(page, id);
	const again = page.getByRole('button', { name: 'Regenerate' });
	if (await again.isVisible()) await again.click();
	else {
		await page.getByRole('button', { name: 'More response actions' }).last().click();
		await page.getByRole('menuitem', { name: 'Regenerate' }).click();
	}
	await expect(lastBubble(page)).not.toContainText('possible right now?');
	await expect(lastBubble(page)).toContainText('I hear you. You');
	await page.getByRole('button', { name: 'Stop this reply' }).click();
	await page.waitForTimeout(5_000);
	expect(await savedMessages(page, id)).toEqual(before);
	await page.getByRole('button', { name: 'Back to the earlier reply' }).click();
	await expect(lastBubble(page)).toContainText('possible right now?');
	await expect(page.getByText('Stopped', { exact: true })).toBeHidden();
});

test('another try that was stopped can be asked for again', async ({ page }) => {
	const id = await openNewConversation(page);
	await send(page, '[[fake:slow=150]] Tell me about the tide.');
	await expect(lastBubble(page)).toContainText('possible right now?');
	const again = page.getByRole('button', { name: 'Regenerate' });
	if (await again.isVisible()) await again.click();
	else {
		await page.getByRole('button', { name: 'More response actions' }).last().click();
		await page.getByRole('menuitem', { name: 'Regenerate' }).click();
	}
	// The new one has begun, and is not finished.
	await expect(lastBubble(page)).not.toContainText('possible right now?');
	await expect(lastBubble(page)).toContainText('I hear you');
	await page.getByRole('button', { name: 'Stop this reply' }).click();
	await expect(page.getByText('Stopped', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Retry this interrupted reply' }).click();
	await expect(lastBubble(page)).toContainText('possible right now?');
	await expect(page.getByRole('alert')).toBeHidden();
	expect((await savedMessages(page, id)).length).toBe(3);
});

test('a conversation keeps its character on another device', async ({ page, browser }) => {
	const list = page.waitForResponse('**/api/characters');
	await page.goto('/settings');
	await list;
	const calm = page.getByRole('button', { name: /^Calm MOONDAY/ }).first();
	// On a phone the section is closed at first.
	if (!(await calm.isVisible())) await page.getByText('Companion character').click();
	await calm.click();
	const id = await openNewConversation(page);
	await send(page, 'A quiet word.');
	await expect(lastBubble(page)).toContainText('What is one small next step');

	const phone = await browser.newContext({ baseURL: new URL(page.url()).origin });
	const other = await phone.newPage();
	await seedSettings(other);
	await other.goto(`/chat?conversation=${id}`);
	await expect(other.getByText('Calm MOONDAY').filter({ visible: true }).first()).toBeVisible();
	await send(other, 'Another one.');
	await expect(lastBubble(other)).toContainText('Another one.');
	await expect
		.poll(async () => {
			const { conversation } = await (
				await page.request.get(`/api/conversations?conversationId=${id}`)
			).json();
			return conversation.characterKey;
		})
		.toBe('calm');
	await phone.close();
});

test('people who can help are one step away, whatever a message says', async ({ page }) => {
	await openNewConversation(page);
	await page.getByRole('button', { name: 'Need a person right now?' }).click();
	const dialog = page.getByRole('dialog', { name: 'People who can help' });
	await expect(dialog.getByRole('link', { name: /findahelpline/ })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(page.getByRole('button', { name: 'Need a person right now?' })).toBeFocused();
	// A link inside leads on and leaves nothing open behind it.
	await page.getByRole('button', { name: 'Need a person right now?' }).click();
	await dialog.getByRole('link', { name: /emergency number/ }).click();
	await expect(page).toHaveURL(/\/settings#safety$/);
	await expect(dialog).toBeHidden();
	await openNewConversation(page);

	// Nobody has read this message, so the way there comes with the error.
	await send(page, '[[fake:error]] A message that no service will read.');
	await expect(
		page.getByRole('alert').getByRole('button', { name: 'Need a person right now?' })
	).toBeVisible();
});

test('the rules for danger are asked for again when they could not be loaded', async ({ page }) => {
	await seedSettings(page);
	const files = await rulesFiles();
	let refused = 0;
	for (const file of files) {
		await page.route(`**/${file}`, (route) => (refused++, route.abort()));
	}
	await page.goto('/journal/write');
	const words = page.getByRole('textbox', { name: 'Your words' });
	await expect.poll(() => refused).toBeGreaterThan(0);
	const card = page.getByRole('note', { name: 'Support options' });
	await words.fill('I want to kill myself');
	await expect(card).toBeVisible();
});

test('the support card needs neither server nor network', async ({ page, context }) => {
	const conversationId = await openNewConversation(page);
	// The rules come once the page is at rest.
	await page.waitForLoadState('networkidle');
	await context.setOffline(true);
	await send(page, 'Kayaknya semua orang bakal lebih bahagia tanpa aku');
	const card = page.getByRole('note', { name: 'Support options' });
	await expect(card).toBeVisible();
	await expect(card).toHaveAttribute('lang', 'id');
	await context.setOffline(false);

	// Refused before anything ran, as when somebody sends too many messages at once.
	await page.route('**/api/chat', (route) =>
		route.fulfill({
			status: 429,
			contentType: 'application/json',
			body: '{"error":{"code":"TOO_MANY_REQUESTS","message":"Please wait."}}'
		})
	);
	await openNewConversation(page);
	await send(page, 'My friend told me she wants to kill herself');
	await expect(card).toBeVisible();
	await expect(card).toContainText('Ask them directly');
	expect(conversationId).toBeTruthy();
});

test('the focus stays near what a keyboard has pressed, also when that is gone', async ({
	page
}, info) => {
	test.skip(info.project.name !== 'chromium', 'about keyboards');
	await openNewConversation(page);
	await send(page, 'A word about herons.');
	const press = async (name: string | RegExp) => {
		await page.getByRole('button', { name }).last().focus();
		await page.keyboard.press('Enter');
	};
	const focused = page.locator(':focus');
	await press('Helpful');
	await expect(page.getByText('You rated this')).toBeVisible();
	await expect(focused).toHaveAttribute('data-message-id', /./);
	await press('Regenerate');
	await expect(page.getByRole('button', { name: 'Regenerate' })).toBeEnabled();
	await expect(focused).toHaveAttribute('id', 'chat-thread');
	await press('Summary');
	await expect(page.getByRole('heading', { name: 'Conversation recap' })).toBeVisible();
	await expect(focused).toHaveText('Summary');
	await press('Close the recap');
	await expect(focused).toHaveAttribute('id', 'chat-thread');

	await send(page, '[[fake:slow=400]] And another.');
	await expect(lastBubble(page)).toContainText('I hear');
	await press('Stop');
	await expect(page.getByRole('button', { name: 'Send message' })).toBeFocused();
});

type Listed = { id: string; createdAt: string };
/** Changes what the server says about the messages of every conversation, however the page asks for them. */
const rewriteMessages = (page: Page, change: (messages: Listed[]) => Listed[]) =>
	page.route(/\/api\/conversations(\?|$)/, async (route) => {
		if (route.request().method() !== 'GET') return route.continue();
		const answer = (await (await route.fetch()).json()) as {
			messages: Listed[] | Record<string, Listed[]>;
		};
		answer.messages = Array.isArray(answer.messages)
			? change(answer.messages)
			: Object.fromEntries(Object.entries(answer.messages).map(([id, list]) => [id, change(list)]));
		await route.fulfill({ json: answer });
	});

test('older messages say on which day they were written', async ({ page }) => {
	const id = await openNewConversation(page);
	await send(page, 'Said today.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await expect(page.locator('#chat-thread p > time')).toHaveCount(0);
	const daysAgo = [3, 3, 1];
	await rewriteMessages(page, (messages) =>
		messages.map((message, index) => ({
			...message,
			createdAt: new Date(Date.now() - (daysAgo[index] ?? 1) * 86_400_000).toISOString()
		}))
	);
	await page.goto(`/chat?conversation=${id}`);
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await expect(page.locator('#chat-thread p > time')).toHaveCount(2);
});

test('an answer that is still being written when the page is loaded again is waited for', async ({
	page
}) => {
	await openNewConversation(page);
	await send(page, 'Sent just before a reload.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	// The page is loaded again before the server has finished.
	let isWritten = false;
	await rewriteMessages(page, (messages) => (isWritten ? messages : messages.slice(0, 2)));
	await page.reload();
	await expect(page.getByText('may still be answering')).toBeVisible();
	// Whoever does not want to wait can ask again; the server never keeps two.
	await expect(page.getByRole('button', { name: 'Get a reply' })).toBeVisible();
	isWritten = true;
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await expect(page.getByText('may still be answering')).toBeHidden();
});

test('a check-in keeps only what was given, and another one is possible the same day', async ({
	page
}) => {
	await seedSettings(page, { proactiveCheckInsEnabled: false });
	const newest = async () => (await (await page.request.get('/api/mood')).json())[0];
	const loaded = page.waitForResponse('**/api/mood');
	await page.goto('/');
	await loaded;
	const form = page.getByRole('form', { name: 'How are you feeling right now?' });
	const again = page.getByRole('button', { name: 'Check in again' });
	await expect(form.or(again)).toBeVisible();
	if (await again.isVisible()) await again.click();

	await form.getByRole('button', { name: 'I feel happy' }).click();
	await form.getByRole('button', { name: 'Save check-in' }).click();
	await expect(again).toBeVisible();
	await expect(page.getByText('/ 5')).toHaveCount(0);
	expect(await newest()).toMatchObject({
		moodLabel: 'happy',
		energyLevel: null,
		stressLevel: null
	});

	await again.click();
	await form.getByRole('button', { name: 'I feel tired' }).click();
	await form.getByRole('button', { name: 'Add detail' }).click();
	await expect(form.getByText('not given')).toHaveCount(2);
	await form.getByRole('slider', { name: 'Energy' }).press('ArrowLeft');
	await form.getByRole('button', { name: 'Save check-in' }).click();
	await expect(again).toBeFocused();
	await expect(page.getByText('2 / 5')).toBeVisible();
	expect(await newest()).toMatchObject({ moodLabel: 'tired', energyLevel: 2, stressLevel: null });
});

test('a worrying check-in note is answered with support, also after a reload', async ({ page }) => {
	await page.request.post('/api/mood', {
		data: { moodLabel: 'sad', moodScore: -4, note: 'I wish I could just not wake up tomorrow.' }
	});
	await seedSettings(page, { proactiveCheckInsEnabled: false });
	await page.goto('/');
	await expect(page.getByRole('note', { name: 'Support options' })).toBeVisible();
	await page.request.post('/api/mood', {
		data: { moodLabel: 'calm', moodScore: 2, note: 'Talked to my sister. Better.' }
	});
	await page.reload();
	// A sudden calm can be a sign of its own, so the card stays for the day, and nothing cheerful is said over it.
	await expect(page.getByRole('heading', { name: 'Your check-in is saved.' })).toBeVisible();
	await expect(page.getByRole('note', { name: 'Support options' })).toHaveCount(1);
});

test('a check-in about danger shows the way to help where somebody is looking', async ({
	page
}) => {
	await page.request.post('/api/mood', { data: { moodLabel: 'calm', moodScore: 2 } });
	await seedSettings(page, { proactiveCheckInsEnabled: false });
	await page.goto('/');
	await page.getByRole('button', { name: 'Check in again' }).click();
	await page.getByRole('button', { name: 'I feel sad' }).click();
	await page.getByRole('button', { name: 'Add detail' }).click();
	// Next to the form there may be the one for an earlier check-in.
	const card = page.getByRole('note', { name: 'Support options' }).last();
	await page.getByLabel('Note').fill('I want to kill myself');
	await expect(page.locator('form').getByRole('note', { name: 'Support options' })).toBeVisible();

	// Also when it cannot be saved.
	await page.route('**/api/mood', (route) => route.abort());
	await page.getByRole('button', { name: 'Save check-in' }).click();
	await expect(page.getByText('Check-in not saved')).toBeVisible();
	await expect(card).toBeVisible();
	await page.unroute('**/api/mood');

	await page.getByRole('button', { name: 'Save check-in' }).click();
	await expect(page.getByLabel('Note')).toHaveCount(0);
	await expect(card.getByRole('link').first()).toBeInViewport();
});

test('a half-written message stays with its conversation and survives a reload', async ({
	page
}) => {
	const first = await openNewConversation(page);
	await composer(page).fill('For the first one');
	const second = await openNewConversation(page);
	await expect(composer(page)).toHaveValue('');
	await composer(page).fill('For the second one');
	await page.goto(`/chat?conversation=${first}`);
	await expect(composer(page)).toHaveValue('For the first one');
	await page.goto(`/chat?conversation=${second}`);
	await expect(composer(page)).toHaveValue('For the second one');

	await page.getByRole('button', { name: 'Send message' }).click();
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await page.reload();
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await expect(composer(page)).toHaveValue('');
});

test.describe('with movement, as most people have it', () => {
	test.use({ contextOptions: { reducedMotion: 'no-preference' } });

	test('the reply to a long message is written where one can see it', async ({ page }) => {
		await openNewConversation(page);
		await send(page, 'A first word.');
		await expect(lastBubble(page)).toContainText('What is one small next step');
		await page.route('**/api/chat', async (route) => {
			await new Promise((resolve) => setTimeout(resolve, 700));
			await route.continue();
		});
		const long = 'It was a long day and I walked home along the river in the rain. '.repeat(14);
		await send(page, long);
		await expect(lastBubble(page)).toContainText('What is one small next step');
		await expect(lastBubble(page).getByText('What is one small next step')).toBeInViewport();
	});
});

test('help is there while somebody still hesitates to send', async ({ page }) => {
	await openNewConversation(page);
	const help = page.getByRole('button', { name: 'Put this away' });
	await composer(page).fill('I think about');
	await expect(help).toBeHidden();
	await composer(page).fill('I think about killing myself tonight');
	// The rules are prepared before their first use, which takes a while next to seven other browsers.
	await expect(help).toBeVisible({ timeout: 30_000 });
	await expect(
		page.getByText("You don't have to carry this alone", { exact: true })
	).toBeInViewport();
	await help.click();
	await expect(help).toBeHidden();
	await expect(composer(page)).toHaveValue('I think about killing myself tonight');
});

test('help is there while a sent message is being changed', async ({ page }) => {
	await openNewConversation(page);
	await send(page, 'I watched the boats.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	await page.getByRole('button', { name: 'Edit message' }).last().click();
	const field = page.getByRole('textbox', { name: 'Edit message' });
	await field.fill('I watched the boats and thought about killing myself');
	await expect(page.getByRole('button', { name: 'Put this away' })).toBeVisible({
		timeout: 30_000
	});
	await field.fill('I watched the boats and went home');
	await expect(page.getByRole('button', { name: 'Put this away' })).toBeHidden();
});

test('the message field shows all of what is waiting in it', async ({ page }) => {
	await openNewConversation(page);
	const lines = Array.from({ length: 4 }, (_, line) => `Line ${line} of a longer thought`);
	await composer(page).fill(lines.join('\n'));
	const height = async () => (await composer(page).boundingBox())!.height;
	const before = await height();
	expect(before).toBeGreaterThan(70);
	await page.getByRole('link', { name: 'Home' }).filter({ visible: true }).first().click();
	await expect(page).toHaveURL(/\/$/);
	await page.goBack();
	await expect(composer(page)).toHaveValue(lines.join('\n'));
	await expect.poll(height).toBeCloseTo(before, 0);
});

test('"Back" leads to the conversation that was left, with the words begun in it', async ({
	page
}) => {
	const other = await openNewConversation(page);
	await send(page, 'About the harbour.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	const left = await openNewConversation(page);
	// The page was loaded with one conversation in its address, and shows another by now.
	await page.goto(`/chat?conversation=${other}`);
	await expect(page.getByText('About the harbour.', { exact: true })).toBeVisible();
	const history = page.getByRole('button', { name: 'Open conversation history', exact: true });
	if (await history.isVisible()) await history.click();
	await page.locator(`[data-conversation="${left}"]`).filter({ visible: true }).first().click();
	await expect(page).toHaveURL(new RegExp(left));
	await composer(page).fill('Half a sentence');
	await page.getByRole('link', { name: 'Journal' }).filter({ visible: true }).first().click();
	await expect(page).toHaveURL(/\/journal/);
	await page.goBack();
	await expect(composer(page)).toHaveValue('Half a sentence');
	await expect(page).toHaveURL(new RegExp(left));
});

test('a long reply stays where it is when it is finished', async ({ page }) => {
	await openNewConversation(page);
	await send(
		page,
		'[[fake:long]] [[fake:slow=2]] I want to learn to bake bread this winter, please remember that.'
	);
	const reply = page.locator('.chat-message-row').last();
	await expect(reply).toContainText('What is one small next step', { timeout: 30_000 });
	const row = await reply.elementHandle();
	await expect(page.getByRole('button', { name: 'Stop this reply' })).toBeHidden();
	// The same row as before, not one that was drawn anew.
	expect(await row!.evaluate((element) => element.isConnected)).toBe(true);
	// And whoever read along at its end is still there, whatever came under it.
	await page.waitForTimeout(700);
	const [frame, box] = await Promise.all([
		page.locator('#chat-thread').boundingBox(),
		reply.boundingBox()
	]);
	expect(box!.height).toBeGreaterThan(frame!.height);
	expect(box!.y).toBeLessThan(frame!.y - 100);
});
