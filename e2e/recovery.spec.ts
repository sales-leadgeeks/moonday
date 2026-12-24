import { expect, test } from '@playwright/test';
import {
	composer,
	lastBubble,
	openNewConversation,
	savedMessages,
	send
} from './helpers/live-chat';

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

	// A reload shows only what is stored, and still offers the missing reply.
	await page.reload();
	await expect(page.getByText('has not answered this yet')).toBeVisible();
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

	await context.setOffline(false);
	await page.getByRole('button', { name: 'Send this message again' }).click();
	await expect(lastBubble(page)).toContainText('Written on the train.');
	await expect(page.getByText('Not sent', { exact: true })).toBeHidden();
	await expect.poll(() => roles(page, conversationId)).toEqual(['assistant', 'user', 'assistant']);
});

test('pressing Enter many times sends one message', async ({ page }) => {
	const conversationId = await openNewConversation(page);
	await composer(page).fill('[[fake:slow=40]] Only once.');
	for (let press = 0; press < 5; press++) await composer(page).press('Enter');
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
