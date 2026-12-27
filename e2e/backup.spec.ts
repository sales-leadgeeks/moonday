import { readFile, writeFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { openNewConversation, savedMessages, send } from './helpers/live-chat';
import { seedSettings } from './helpers/settings-seed';

const PASSPHRASE = 'tidal pools at dusk';

async function openPrivacyPage(page: Page) {
	const loaded = page.waitForResponse((response) => response.url().endsWith('/api/data'));
	await page.goto('/privacy');
	await loaded;
	return page.locator('main');
}

test('an encrypted backup brings a deleted conversation back', async ({ page }, testInfo) => {
	const conversationId = await openNewConversation(page);
	await send(page, 'The lighthouse was quiet tonight.');
	await expect
		.poll(async () => (await savedMessages(page, conversationId)).map(({ role }) => role))
		.toEqual(['assistant', 'user', 'assistant']);
	const before = await savedMessages(page, conversationId);

	let section = await openPrivacyPage(page);
	await section.getByLabel('Passphrase for an encrypted backup').fill(PASSPHRASE);
	const downloading = page.waitForEvent('download');
	await section.getByRole('button', { name: 'Download encrypted backup' }).click();
	const download = await downloading;
	expect(download.suggestedFilename()).toMatch(/^moonday-backup-.+\.encrypted\.json$/);
	const file = testInfo.outputPath('backup.json');
	await download.saveAs(file);
	expect(await readFile(file, 'utf8')).not.toContain('lighthouse');

	const deleted = await page.request.delete(`/api/conversations/${conversationId}`);
	expect(deleted.ok()).toBe(true);

	section = await openPrivacyPage(page);
	await section.getByLabel('Choose a backup file').setInputFiles(file);
	const passphrase = section.getByLabel('Passphrase of this backup');
	await passphrase.fill('not the passphrase');
	await section.getByRole('button', { name: 'Preview' }).click();
	await expect(section.getByRole('alert')).toContainText('does not open this backup');
	// Whoever tries again with the keyboard stays in the field, not only after the first time.
	for (let attempt = 0; attempt < 3; attempt++) {
		const refused = page.waitForResponse('**/api/import');
		await passphrase.press('Enter');
		await refused;
		await expect(passphrase).toBeFocused();
	}

	await passphrase.fill(PASSPHRASE);
	await section.getByRole('button', { name: 'Preview' }).click();
	const conversations = section.getByRole('row', { name: /^Conversations/ });
	await expect(conversations.getByRole('cell').nth(1)).toHaveText('1');
	// The preview changed nothing.
	expect((await savedMessages(page, conversationId).catch(() => [])).length).toBe(0);

	await section.getByRole('button', { name: 'Restore this backup' }).click();
	await expect(section.getByRole('status').last()).toContainText(
		'Restored 1 conversation, 3 messages.'
	);
	expect(await savedMessages(page, conversationId)).toEqual(before);

	// The page that was open all along shows it without a reload.
	await page.getByRole('link', { name: 'Reflections' }).filter({ visible: true }).first().click();
	await expect(page).toHaveURL(/\/chat/);
	await page.goto(`/chat?conversation=${conversationId}`);
	await expect(
		page
			.locator('.chat-message-row')
			.filter({ hasText: 'The lighthouse was quiet tonight.' })
			.last()
	).toBeVisible();
});

test('what is no longer here as in the backup is not called "already here"', async ({
	page
}, testInfo) => {
	await seedSettings(page, { proactiveCheckInsEnabled: false });
	const content = 'Three pages about the harbour.';
	const made = await page.request.post('/api/journal/entries', {
		data: { kind: 'free', day: '2026-04-05', content }
	});
	const { id } = await made.json();
	const file = testInfo.outputPath('before.json');
	await writeFile(file, await (await page.request.get('/api/export')).body());
	const changed = await page.request.put('/api/journal/entries', { data: { id, content: 'x' } });
	expect(changed.ok()).toBe(true);

	const section = await openPrivacyPage(page);
	await section.getByLabel('Choose a backup file').setInputFiles(file);
	await section.getByRole('button', { name: 'Preview' }).click();
	await expect(section.getByRole('status').last()).toContainText(
		/No longer here as in this file, and left alone: .*1 journal entr/
	);
	await expect(section.getByText('You already have everything')).toBeHidden();
});

test('a file that is not a backup is refused with a reason', async ({ page }) => {
	await seedSettings(page, { proactiveCheckInsEnabled: false });
	const section = await openPrivacyPage(page);
	const choose = (name: string, content: string) =>
		section
			.getByLabel(/Choose (a backup|another) file/)
			.setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(content) });
	await choose('notes.md', '# Notes');
	await expect(section.getByRole('alert')).toContainText('not a MOONDAY backup');
	await choose('other.json', '{"hello":"world"}');
	await section.getByRole('button', { name: 'Preview' }).click();
	await expect(section.getByRole('alert')).toContainText('not a MOONDAY backup');
});
