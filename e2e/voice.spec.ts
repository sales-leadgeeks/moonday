import { expect, test, type Page } from '@playwright/test';
import { composer, lastBubble, openNewConversation, send } from './helpers/live-chat';
import { seedSettings } from './helpers/settings-seed';

/**
 * A pretended microphone and a pretended voice: what they do is decided here, the rest is the real page.
 * How it sounds, and whether real devices behave, has to be heard by a person.
 */
async function pretendDevices(page: Page, { voices = ['en-US', 'id-ID'] } = {}) {
	await page.addInitScript((languages) => {
		const spoken: Array<{ text: string; lang: string; voice: string }> = [];
		Object.assign(window, { spoken });
		const list = languages.map((lang) => ({ name: `Voice ${lang}`, lang, localService: true }));
		let queue: SpeechSynthesisUtterance[] = [];
		class Utterance {
			lang = '';
			voice: { name: string } | null = null;
			onstart: (() => void) | null = null;
			onend: (() => void) | null = null;
			constructor(public text: string) {}
		}
		Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance });
		Object.defineProperty(window, 'speechSynthesis', {
			value: {
				getVoices: () => list,
				speak: (utterance: SpeechSynthesisUtterance) => {
					queue.push(utterance);
					spoken.push({
						text: utterance.text,
						lang: utterance.lang,
						voice: utterance.voice?.name ?? ''
					});
					setTimeout(
						() => queue.includes(utterance) && utterance.onstart?.(new Event('start') as never)
					);
				},
				cancel: () => (queue = [])
			}
		});
		Object.defineProperty(navigator, 'mediaDevices', {
			value: { getUserMedia: async () => ({ getTracks: () => [{ stop: () => {} }] }) }
		});
		class Recorder {
			static isTypeSupported = (type: string) => type === 'audio/webm';
			state = 'inactive';
			mimeType = 'audio/webm';
			ondataavailable: ((event: { data: Blob }) => void) | null = null;
			onstop: (() => void) | null = null;
			start() {
				this.state = 'recording';
			}
			stop() {
				this.state = 'inactive';
				this.ondataavailable?.({
					data: new Blob([new Uint8Array([0x1a, 0x45, 0xdf, 0xa3]), 'sound'], {
						type: 'audio/webm'
					})
				});
				this.onstop?.();
			}
		}
		Object.defineProperty(window, 'MediaRecorder', { value: Recorder });
	}, voices);
}
const spoken = (page: Page) =>
	page.evaluate(
		() => (window as unknown as { spoken: Array<{ text: string; lang: string }> }).spoken
	);
const microphone = (page: Page) => page.getByRole('button', { name: 'Start voice dictation' });

test('dictated words come after the typed ones, and are only sent by hand', async ({ page }) => {
	await pretendDevices(page);
	await openNewConversation(page);
	const sent: string[] = [];
	page.on('request', (request) => {
		if (new URL(request.url()).pathname === '/api/chat') sent.push(request.url());
	});
	await composer(page).fill('Typed first.');
	await microphone(page).click();
	await expect(page.getByRole('timer')).toHaveText('0:00');
	await page.getByRole('button', { name: 'Stop voice dictation' }).click();
	const text = page.locator('textarea').first();
	await expect(text).toHaveValue('Typed first. This is a scripted transcript.');
	await expect(text).toBeFocused();
	expect(sent).toEqual([]);

	await page.getByRole('button', { name: 'Discard' }).click();
	await expect(text).toHaveValue('Typed first.');
});

test('a recording that did not arrive is kept for another try', async ({ page }) => {
	await pretendDevices(page);
	await openNewConversation(page);
	await page.route('**/api/transcribe', (route) => route.abort());
	await microphone(page).click();
	await page.getByRole('button', { name: 'Stop voice dictation' }).click();
	const problem = page.getByRole('alert');
	await expect(problem).toBeVisible();
	await page.unroute('**/api/transcribe');
	await problem.getByRole('button', { name: 'Try again' }).click();
	await expect(composer(page)).toHaveValue('This is a scripted transcript.');
	await expect(problem).toBeHidden();
});

test('dictation can be called off, and leaving the page asks before it ends it', async ({
	page
}) => {
	await pretendDevices(page);
	await openNewConversation(page);
	const uploads: string[] = [];
	page.on('request', (request) => {
		if (request.url().includes('/api/transcribe')) uploads.push(request.url());
	});
	await microphone(page).click();
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(page.getByRole('timer')).toBeHidden();
	await expect(composer(page)).toHaveValue('');

	await microphone(page).click();
	await expect(page.getByRole('timer')).toBeVisible();
	const memories = page.getByRole('link', { name: 'Memories' }).filter({ visible: true });
	await memories.click();
	await expect(page.getByText('What you said has not become text yet')).toBeVisible();
	await page.getByRole('button', { name: 'Stay here' }).click();
	await expect(page.getByRole('timer')).toBeVisible();
	await memories.click();
	await page.getByRole('button', { name: 'Leave', exact: true }).click();
	await expect(page).toHaveURL(/\/memories$/);
	await page.goBack();
	await expect(microphone(page)).toBeVisible();
	expect(uploads).toEqual([]);
});

test('the browser reads a reply when MOONDAY’s own voice is not running', async ({ page }) => {
	await pretendDevices(page);
	await openNewConversation(page);
	// Nothing listens at the address of the voice service in this test.
	await send(page, 'A short walk helped today.');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	expect(await spoken(page)).toEqual([]);

	await lastBubble(page).getByRole('button', { name: 'More response actions' }).click();
	await page.getByRole('menuitem', { name: 'Speak response' }).click();
	await expect(page.getByText('Reading aloud with a voice of your browser.').last()).toBeVisible();
	const [first] = await spoken(page);
	expect(first).toMatchObject({ lang: 'en-US', voice: 'Voice en-US' });
	await page
		.getByRole('button', { name: 'Stop speaking' })
		.filter({ visible: true })
		.first()
		.click();
	await expect(page.getByText('Reading aloud with a voice of your browser.')).toBeHidden();
});

test('an Indonesian reply is read by an Indonesian voice, or not at all', async ({ page }) => {
	await pretendDevices(page, { voices: ['en-US'] });
	await openNewConversation(page);
	await send(page, 'Aku capek banget hari ini, pengen tidur aja.');
	await expect(lastBubble(page)).toContainText(/kecil/);
	await lastBubble(page).getByRole('button', { name: 'More response actions' }).click();
	await page.getByRole('menuitem', { name: 'Speak response' }).click();
	await expect(page.getByRole('alert')).toContainText('no Indonesian voice');
	expect(await spoken(page)).toEqual([]);
	// Writing goes on as if nothing had happened.
	await composer(page).fill('Still here');
	await expect(page.getByRole('button', { name: 'Send message' })).toBeEnabled();
});

test('a sample in the settings says who reads', async ({ page }) => {
	await pretendDevices(page);
	await seedSettings(page);
	await page.goto('/settings');
	await page.waitForLoadState('networkidle');
	const sample = page.getByRole('button', { name: 'Listen to a sample' });
	await expect(async () => {
		if (!(await sample.isVisible())) await page.getByText('Voice', { exact: true }).click();
		await expect(sample).toBeVisible({ timeout: 500 });
	}).toPass();
	await sample.click();
	await expect(page.getByText('That was “Voice en-US”, a voice of your browser.')).toBeVisible();
});

test('an old reply is never read aloud by itself', async ({ page }) => {
	await pretendDevices(page);
	const aloud = { voiceOutputEnabled: true };
	const older = await openNewConversation(page, 'en', aloud);
	await send(page, 'A private word about the garden.');
	await expect(lastBubble(page)).toContainText('small next step');
	await expect.poll(async () => (await spoken(page)).length).toBeGreaterThan(0);
	await openNewConversation(page, 'en', aloud);

	// By its address, by a reload, and from the list.
	const isThere = () => expect(lastBubble(page)).toContainText('small next step');
	await page.goto(`/chat?conversation=${older}`);
	await isThere();
	await page.reload();
	await isThere();
	await page.waitForTimeout(500);
	expect(await spoken(page)).toEqual([]);
	// A new one is.
	await send(page, 'And now?');
	await expect.poll(async () => (await spoken(page)).length).toBeGreaterThan(0);
});

test('nothing is recorded for an online service while the words are to stay here', async ({
	page
}) => {
	await pretendDevices(page);
	// As it is with `OLLAMA_MODEL` and a Groq key, once Ollama was chosen.
	await openNewConversation(page, 'en', { chosenProvider: 'ollama' });
	const button = page.getByRole('button', { name: 'Start voice dictation' });
	await expect(button).toBeDisabled();
	await button.click({ force: true });
	await expect(page.getByText(/recordings would go to an online service/)).toBeVisible();
	await expect(page.getByRole('timer')).toBeHidden();
});
