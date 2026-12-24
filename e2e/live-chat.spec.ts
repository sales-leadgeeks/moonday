import { seedSettings } from './helpers/settings-seed';
import { expect, test } from '@playwright/test';
import {
	composer,
	lastBubble,
	openNewConversation,
	savedMessages,
	send
} from './helpers/live-chat';

// These specs mock nothing: browser, API, database and provider routing are the real ones. Only the
// model behind the provider interface is scripted.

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
	const topic = `lavender tea number ${info.workerIndex}${Date.now()}`;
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
	await expect(page.getByText('used for this reply')).toBeVisible();
	await expect(page.getByRole('link', { name: /I prefer lavender/ })).toBeVisible();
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
	// The default settings name a provider explicitly, which rules out a silent switch; the
	// terminal client and the title task use the routed default instead.
	const response = await page.request.post('/api/chat', {
		data: { conversationId, message: '[[fake:down=groq]] Hello again.', stream: false }
	});
	expect(response.ok()).toBe(true);
	const saved = await savedMessages(page, conversationId);
	expect(saved.at(-1)?.content).toContain('Hello again.');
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

test('the support card needs neither server nor network', async ({ page, context }) => {
	const conversationId = await openNewConversation(page);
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
	await expect(page.getByRole('heading', { name: 'You checked in. Nice.' })).toBeVisible();
	await expect(page.getByRole('note', { name: 'Support options' })).toHaveCount(0);
});
