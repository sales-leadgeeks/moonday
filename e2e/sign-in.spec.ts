import { expect, test, type Browser, type Page } from '@playwright/test';
import { OWNER_PASSWORD, SIGN_IN_BASE_URL } from './helpers/sign-in-server';
import { E2E_DEFAULT_SETTINGS } from './helpers/settings-seed';

test.use({ baseURL: SIGN_IN_BASE_URL });
// One owner and one throttle for all of them.
test.describe.configure({ mode: 'serial' });

/** Another person at another machine. */
async function openBrowser(browser: Browser): Promise<Page> {
	const context = await browser.newContext({
		baseURL: SIGN_IN_BASE_URL,
		storageState: {
			cookies: [],
			origins: [
				{
					origin: SIGN_IN_BASE_URL,
					localStorage: [
						{
							name: 'moonday_settings',
							value: JSON.stringify({ ...E2E_DEFAULT_SETTINGS, proactiveCheckInsEnabled: false })
						}
					]
				}
			]
		}
	});
	return context.newPage();
}

async function signIn(page: Page, username: string, password: string) {
	await page.getByLabel('Name').fill(username);
	await page.getByLabel('Password').fill(password);
	await page.getByRole('button', { name: 'Sign in' }).click();
}

async function openSection(page: Page, title: string) {
	const section = page.locator('details', { has: page.getByText(title, { exact: true }) });
	// A section that is opened before the page has taken over closes again.
	await expect(async () => {
		if ((await section.getAttribute('open')) === null) await section.locator('summary').click();
		await page.waitForTimeout(200);
		expect(await section.getAttribute('open')).not.toBeNull();
	}).toPass();
	return section;
}

test('a stranger sees the sign-in page and nothing else', async ({ page, request }) => {
	await page.goto('/memories?focus=abc');
	await expect(page).toHaveURL(/\/login\?next=/);
	await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
	await expect(page.getByRole('navigation')).toHaveCount(0);
	expect((await request.get('/api/memories')).status()).toBe(401);
	expect((await request.get('/api/export')).status()).toBe(401);

	await signIn(page, 'owner', 'not the password');
	await expect(page.getByRole('alert')).toContainText('do not match');
	await expect(page.getByLabel('Password')).toHaveValue('');
});

test('signing in never leads to another site, nor to a file', async ({ page }) => {
	for (const next of [
		'https://evil.example/',
		'//evil.example/',
		'/\\evil.example/',
		'/.//evil.example/',
		'/x/..//evil.example/',
		// All words there are, readable, in the folder for downloads.
		'/api/export',
		'/x/../API/export'
	]) {
		await page.context().clearCookies();
		await page.goto(`/login?${new URLSearchParams({ next })}`);
		await signIn(page, 'owner', OWNER_PASSWORD);
		await expect(page).toHaveURL(`${SIGN_IN_BASE_URL}/`);
	}
});

test('two people share an installation without seeing each other', async ({
	browser
}, testInfo) => {
	// Another try finds what the first one left behind.
	const attempt = `${testInfo.project.name}${testInfo.retry || ''}`;
	const member = `budi-${attempt}`;
	const password = 'nine quiet harbours';
	const ownerPage = await openBrowser(browser);
	await ownerPage.goto('/settings');
	await signIn(ownerPage, 'owner', OWNER_PASSWORD);
	// Back where they were going.
	await expect(ownerPage).toHaveURL(/\/settings$/);

	const people = await openSection(ownerPage, 'People');
	await people.getByLabel('Name', { exact: true }).fill(member);
	await people.getByLabel('First password').fill(password);
	await people.getByRole('button', { name: 'Add account' }).click();
	await expect(people.getByRole('status')).toContainText(`${member} can sign in now`);

	const saved = await ownerPage.request.post('/api/memories', {
		data: {
			type: 'preference',
			title: `Lighthouse walks of the owner ${attempt}`,
			content: `The owner likes walking alone at night, says ${attempt}.`,
			importance: 5,
			confidence: 0.9
		}
	});
	expect(saved.status(), await saved.text()).toBe(201);
	const { id } = (await saved.json()) as { id: string };

	const memberPage = await openBrowser(browser);
	await memberPage.goto('/memories');
	await signIn(memberPage, member, password);
	// The owner knows this password, so it opens nothing yet.
	await expect(memberPage.getByRole('heading', { name: 'One more step' })).toBeVisible();
	// Whoever signs in with the keyboard goes on typing here.
	await expect(memberPage.getByLabel('Your own password')).toBeFocused();
	expect((await memberPage.request.get('/api/memories')).status()).toBe(403);
	await memberPage.goto('/settings');
	await expect(memberPage).toHaveURL(/\/login/);
	await memberPage.getByLabel('The password you were given').fill(password);
	await memberPage.getByLabel('Your own password').fill('only budi knows this');
	await memberPage.getByRole('button', { name: 'Save and continue' }).click();
	await expect(memberPage).toHaveURL(/\/settings$/);
	await memberPage.goto('/memories');
	// Somebody new in this browser: what it remembered about the last person is gone, the tour included.
	await memberPage.getByRole('button', { name: 'Skip for now' }).click();
	await expect(memberPage.getByText('Lighthouse walks of the owner')).toHaveCount(0);
	expect((await memberPage.request.delete('/api/memories', { data: { id } })).status()).toBe(404);
	expect((await memberPage.request.get('/api/accounts')).status()).toBe(403);
	await memberPage.goto('/settings');
	await expect(memberPage.getByText('Your account', { exact: true })).toBeVisible();
	await expect(memberPage.getByText('People', { exact: true })).toHaveCount(0);

	// The owner removes the account; the member's open page notices with its next request.
	await people.getByRole('button', { name: `Remove ${member}` }).click();
	await ownerPage.getByRole('button', { name: 'Remove account and data' }).click();
	await expect(people.getByRole('status')).toContainText(`${member} was removed`);
	await memberPage
		.getByRole('link', { name: 'Memories' })
		.filter({ visible: true })
		.first()
		.click();
	await expect(memberPage).toHaveURL(/\/login/);
	await ownerPage.context().close();
	await memberPage.context().close();
});

test('signing out waits for what is not saved yet, or asks', async ({ browser, isMobile }) => {
	test.skip(isMobile, 'on a phone it is in the settings, and leads away from the words first');
	const page = await openBrowser(browser);
	await page.goto('/journal/write');
	await signIn(page, 'owner', OWNER_PASSWORD);
	const words = page.getByRole('textbox', { name: 'Your words' });
	await expect(page.getByText('Saves by itself while you write.')).toBeVisible();
	const signOut = page.getByRole('button', { name: 'Sign out', exact: true }).first();
	const text = `One more thing ${Date.now()}`;
	await words.fill(text);
	await signOut.click();
	await expect(page).toHaveURL(/\/login/);
	await page.goto('/login?next=/memories');
	await signIn(page, 'owner', OWNER_PASSWORD);
	await expect(page).toHaveURL(`${SIGN_IN_BASE_URL}/memories`);
	await page.goto('/journal');
	await expect(page.getByText(text).first()).toBeVisible();

	// Nothing saves this one by itself.
	await page.goto('/settings/characters/new');
	const name = page.getByRole('textbox', { name: 'Name', exact: true });
	await name.fill('Juniper');
	await signOut.click();
	const question = page.getByRole('alertdialog', { name: 'Leave without saving?' });
	await question.getByRole('button', { name: 'Stay here' }).click();
	expect((await page.request.get('/api/memories')).status()).toBe(200);
	await expect(name).toHaveValue('Juniper');
	await signOut.click();
	await question.getByRole('button', { name: 'Leave' }).click();
	await expect(page).toHaveURL(/\/login/);
	expect((await page.request.get('/api/memories')).status()).toBe(401);
	await page.context().close();
});

test('signing out asks before it removes words that were never sent', async ({
	browser,
	isMobile
}) => {
	const page = await openBrowser(browser);
	await page.goto('/chat');
	await signIn(page, 'owner', OWNER_PASSWORD);
	const field = page.getByRole('textbox', { name: 'Share a thought…' });
	await field.fill('Half a sentence about');
	// Begun here, and left for another page.
	await page.goto('/settings');
	const signOut = isMobile
		? (await openSection(page, 'Your account')).getByRole('button', {
				name: 'Sign out',
				exact: true
			})
		: page.getByRole('button', { name: 'Sign out', exact: true }).first();
	await signOut.click();
	const question = page.getByRole('alertdialog', { name: 'Sign out and lose what is not sent?' });
	await question.getByRole('button', { name: 'Stay here' }).click();
	expect((await page.request.get('/api/memories')).status()).toBe(200);
	await page.goto('/chat');
	await expect(field).toHaveValue('Half a sentence about');
	await field.fill('');
	await page.goto('/settings');
	if (isMobile) await openSection(page, 'Your account');
	await signOut.click();
	await expect(page).toHaveURL(/\/login/);
	await page.context().close();
});

test('what was not saved survives signing in again in another tab', async ({ browser }) => {
	const page = await openBrowser(browser);
	await page.goto('/memories');
	await signIn(page, 'owner', OWNER_PASSWORD);
	await page.getByRole('button', { name: 'Add something yourself' }).click();
	await page.getByRole('textbox', { name: 'Title' }).fill('Rain');
	const words = page.getByRole('textbox', { name: 'Content' });
	await words.fill('Likes the smell of rain.');
	await page.context().clearCookies();
	const save = page.getByRole('button', { name: 'Remember this' });
	await save.click();
	await expect(page.getByText('Sign in again in another tab')).toBeVisible();

	const other = await page.context().newPage();
	await other.goto('/login');
	await signIn(other, 'owner', OWNER_PASSWORD);
	await expect(other).not.toHaveURL(/\/login/);
	await expect(words).toHaveValue('Likes the smell of rain.');
	await save.click();
	await expect(page.getByText('Likes the smell of rain.').first()).toBeVisible();
	await page.context().close();
});

test('signing out ends it in every tab and forgets the person', async ({ browser, isMobile }) => {
	const page = await openBrowser(browser);
	await page.goto('/privacy');
	await signIn(page, 'owner', OWNER_PASSWORD);
	await expect(page).toHaveURL(/\/privacy$/);
	const other = await page.context().newPage();
	await other.goto('/journal');
	await expect(other).toHaveURL(/\/journal$/);
	await page.request.patch('/api/settings', { data: { localEmergencyNumber: '118' } });

	if (isMobile) {
		await page.goto('/settings');
		const account = await openSection(page, 'Your account');
		await account.getByRole('button', { name: 'Sign out', exact: true }).click();
	} else {
		await page.getByRole('button', { name: 'Sign out', exact: true }).first().click();
	}
	await expect(page).toHaveURL(/\/login/);
	await expect(other).toHaveURL(/\/login/);
	expect((await page.request.get('/api/memories')).status()).toBe(401);
	const kept = () => page.evaluate(() => JSON.stringify({ ...localStorage }));
	// Two tabs forget at the same time, and one may look while the other is in the middle of it.
	await expect.poll(kept).toContain('theme');
	await expect.poll(kept).not.toContain('118');

	// A tab that was still loading may not know yet, and write down what it had.
	const writeLate = () =>
		other.evaluate(() =>
			localStorage.setItem(
				'moonday_settings',
				JSON.stringify({ theme: 'dark', localEmergencyNumber: '118' })
			)
		);
	await writeLate();
	await other.goto('/journal');
	await expect(other).toHaveURL(/\/login/);
	// Two tabs forget at the same time, and one may look while the other is in the middle of it.
	await expect.poll(kept).toContain('theme');
	await expect.poll(kept).not.toContain('118');

	// When a session merely ran out, the same person comes back to what they had.
	await signIn(page, 'owner', OWNER_PASSWORD);
	await expect(page).toHaveURL(/\/$/);
	// A request that is still on its way would be refused, and MOONDAY would go to the sign-in page by itself.
	await page.waitForLoadState('networkidle');
	await page.context().clearCookies();
	await writeLate();
	await page.goto('/login');
	await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
	await page.waitForLoadState('networkidle');
	expect(await kept()).toContain('118');
	await page.context().close();
});
