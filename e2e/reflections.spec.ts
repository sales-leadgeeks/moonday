import { expect, test } from '@playwright/test';
import { seedSettings } from './helpers/settings-seed';

test('a guided reflection is walked through, corrected and saved', async ({ page }, info) => {
	await seedSettings(page);
	const good = `A blue bicycle ${info.workerIndex}${Date.now()}`;
	await page.goto('/journal');
	await page.getByRole('link', { name: /^Three good things/ }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'What was good today, however small?'
	);
	const answer = page.getByRole('textbox');
	await answer.fill('Something else');
	await page.getByRole('button', { name: 'Next' }).click();
	// The new question has the focus, so a screen reader reads it.
	await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
	await expect(answer).toHaveValue('');
	await page.getByRole('button', { name: 'Next' }).click();
	await answer.fill('I went outside');
	await page.getByRole('button', { name: 'Look back' }).click();

	await expect(page.getByText('Who made something a little easier?')).toBeHidden();
	await page.getByRole('button', { name: /^Change your answer to: What was good today/ }).click();
	await answer.fill(good);
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(answer).toHaveValue('I went outside');
	await page.getByRole('button', { name: 'Look back' }).click();
	await page.getByRole('button', { name: 'Save to my journal' }).click();

	await expect(page).toHaveURL(/\/journal$/);
	const entry = page.getByRole('listitem').filter({ hasText: good });
	await expect(entry).toContainText('I went outside');
	await entry.getByRole('button', { name: /^Delete entry/ }).click();
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(entry).toBeHidden();
});

test('leaving keeps nothing, and talking about it sends nothing by itself', async ({ page }) => {
	await seedSettings(page);
	const requests: string[] = [];
	page.on('request', (request) => {
		if (request.method() !== 'GET') requests.push(`${request.method()} ${request.url()}`);
	});
	await page.goto('/journal/reflect/evening');
	await page.getByRole('textbox').fill('The unopened letter');
	await page.getByRole('link', { name: 'Leave' }).click();
	await expect(page).toHaveURL(/\/journal$/);
	await page.goto('/journal/reflect/evening');
	await expect(page.getByRole('textbox')).toHaveValue('');

	await page.getByRole('textbox').fill('The unopened letter');
	for (let step = 0; step < 3; step++) await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'Look back' }).click();
	await page.getByRole('button', { name: 'Talk about it with MOONDAY' }).click();
	await expect(page).toHaveURL(/\/chat/);
	await expect(page.getByPlaceholder('Share a thought…')).toHaveValue(/The unopened letter/);
	expect(requests.filter((request) => /entries|\/api\/chat/.test(request))).toEqual([]);
});

test('answers are not lost by a wrong tap, only by leaving on purpose', async ({ page }) => {
	await seedSettings(page);
	await page.goto('/journal/reflect/evening');
	// Before the page is ready there is nobody who could ask.
	await page.waitForLoadState('networkidle');
	await page.getByRole('textbox').fill('The unopened letter');
	await page.getByRole('link', { name: 'Home' }).filter({ visible: true }).first().click();
	const question = page.getByRole('alertdialog');
	await expect(question).toBeVisible();
	await question.getByRole('button', { name: 'Stay' }).click();
	await expect(page.getByRole('textbox')).toHaveValue('The unopened letter');
	await page.getByRole('link', { name: 'Home' }).filter({ visible: true }).first().click();
	await question.getByRole('button', { name: 'Leave' }).click();
	await expect(page).toHaveURL('/');
});

test('a worrying answer is met with support, and nothing needs to be saved for it', async ({
	page
}) => {
	await seedSettings(page);
	await page.goto('/journal/reflect/feeling');
	await page.getByRole('textbox').fill('I do not want to be here anymore.');
	await expect(page.getByRole('note', { name: 'Support options' })).toBeVisible();
	await page.goto('/journal/reflect/nonsense');
	await expect(page.getByText('This reflection does not exist.')).toBeVisible();
});

test('nobody is asked for reasons to die', async ({ page }) => {
	await seedSettings(page);
	await page.goto('/journal/reflect/reframe');
	await page.getByRole('textbox').fill('Everyone would be better off if I was dead');
	await expect(page.getByRole('note', { name: 'Support options' })).toBeVisible();
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(page.getByRole('heading', { name: /What speaks against it/ })).toBeVisible();
	await page.getByRole('button', { name: 'Back' }).click();
	await expect(page.getByRole('heading', { name: /What is the thought/ })).toBeVisible();
	await page.getByRole('textbox').fill('I never finish anything');
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(page.getByRole('heading', { name: 'What speaks for it?' })).toBeVisible();
});
