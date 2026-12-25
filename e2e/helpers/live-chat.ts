import { expect, type Page, type Response } from '@playwright/test';
import { seedSettings } from './settings-seed';

function isConversationsRequest(method: 'GET' | 'POST') {
	return (response: Response) =>
		new URL(response.url()).pathname === '/api/conversations' &&
		response.request().method() === method;
}

/**
 * Opens a conversation of its own on the real API and database. Replies come from the scripted
 * provider that `playwright.config.ts` enables with `MOONDAY_FAKE_AI`.
 */
const BUTTONS = {
	en: { start: 'Start a new conversation', history: 'Open conversation history' },
	id: { start: 'Mulai percakapan baru', history: 'Buka riwayat percakapan' }
};

export async function openNewConversation(
	page: Page,
	language: keyof typeof BUTTONS = 'en',
	settings: Record<string, unknown> = {}
) {
	const quiet = { proactiveCheckInsEnabled: false, voiceOutputEnabled: false };
	await seedSettings(page, { ...quiet, ...settings });
	// The page is server-rendered; its own first request proves that handlers are attached.
	const hydrated = page.waitForResponse(isConversationsRequest('GET'));
	await page.goto('/chat');
	await hydrated;
	// On an empty database the page first creates a conversation of its own; its greeting shows.
	await expect(lastBubble(page)).toBeVisible();

	const newConversation = page
		.getByRole('button', { name: BUTTONS[language].start })
		.filter({ visible: true });
	if ((await newConversation.count()) === 0) {
		await page.getByRole('button', { name: BUTTONS[language].history, exact: true }).click();
	}
	const created = page.waitForResponse(isConversationsRequest('POST'));
	await newConversation.click();
	const { conversation } = (await (await created).json()) as { conversation: { id: string } };
	// Choosing or creating a conversation closes the drawer on small screens.
	await expect(page.locator('textarea').first()).toBeInViewport();
	return conversation.id;
}

export function composer(page: Page) {
	return page.getByRole('textbox', { name: 'Share a thought…' });
}

/** The newest message on screen, whoever wrote it. */
export function lastBubble(page: Page) {
	return page.locator('.chat-message-row').last();
}

export async function send(page: Page, text: string) {
	await composer(page).fill(text);
	await page.getByRole('button', { name: 'Send message' }).click();
}

/** What the database holds for a conversation, oldest first. */
export async function savedMessages(page: Page, conversationId: string) {
	const response = await page.request.get(
		`/api/conversations?conversationId=${conversationId}&limit=40`
	);
	expect(response.ok()).toBe(true);
	const { messages } = (await response.json()) as {
		messages: Array<{ id: string; role: string; content: string }>;
	};
	return messages.map(({ role, content }) => ({ role, content }));
}
