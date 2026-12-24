import { expect, test } from '@playwright/test';
import { seedSettings } from './helpers/settings-seed';

const landlord = {
	kind: 'topic',
	word: 'landlord',
	key: 'topic:rent:heavier',
	direction: 'heavier',
	days: 6,
	outOf: 7,
	average: -2.4,
	otherwise: 0.8,
	evidence: ['2026-07-20', '2026-07-14']
};
const report = (insights: unknown[], daysSeen = 40) => ({ insights, daysSeen, daysNeeded: 14 });

test('a possible pattern shows what it rests on, and the user has the last word', async ({
	page
}) => {
	await seedSettings(page);
	let shown = [landlord];
	const sent: unknown[] = [];
	await page.route('**/api/insights**', (route) => {
		const method = route.request().method();
		if (method !== 'GET') sent.push([method, route.request().postDataJSON()]);
		if (method === 'POST') shown = [];
		if (method === 'DELETE') shown = [landlord];
		return route.fulfill({
			status: method === 'POST' ? 201 : 200,
			json: method === 'GET' ? report(shown) : { id: '7f0f6c1e-0d4e-4a7b-9b0e-0f6c1e0d4e4a' }
		});
	});
	let remembered: Record<string, unknown> = {};
	await page.route('**/api/memories', (route) => {
		remembered = route.request().postDataJSON();
		return route.fulfill({ status: 201, json: { id: 'm1', ...remembered } });
	});

	await page.goto('/journal');
	const panel = page.getByRole('region', { name: 'What might go together' });
	await expect(panel).toContainText('“landlord” might weigh on you a little.');
	await expect(panel).toContainText('You wrote about it on 7 days. On 6 of them');
	await panel.getByText('Which days?').click();
	await expect(panel).toContainText('Average mood -2.4 on those days');

	await panel.getByRole('button', { name: /^That is not me/ }).click();
	await expect(panel).toContainText('Okay, that is not you. It will not come back.');
	await expect(panel).toContainText('Nothing stands out clearly right now.');
	await panel.getByRole('button', { name: 'Undo' }).click();
	await expect(panel).toContainText('“landlord”');
	expect(sent).toEqual([
		['POST', { pattern: 'topic:rent:heavier' }],
		['DELETE', { id: '7f0f6c1e-0d4e-4a7b-9b0e-0f6c1e0d4e4a' }]
	]);

	await panel.getByRole('button', { name: /^Keep in my words/ }).click();
	await panel.getByLabel('Content').fill('Letters from the landlord spoil my mornings.');
	await panel.getByRole('button', { name: 'Remember this' }).click();
	await expect(page.getByText('Saved to your memories.')).toBeVisible();
	expect(remembered).toMatchObject({
		type: 'emotional_pattern',
		content: 'Letters from the landlord spoil my mornings.'
	});
});

test('too few days are said plainly and without any hurry', async ({ page }) => {
	await seedSettings(page);
	await page.route('**/api/insights**', (route) => route.fulfill({ json: report([], 3) }));
	await page.goto('/journal');
	await expect(page.getByRole('region', { name: 'What might go together' })).toContainText(
		'There is not enough to go on yet.'
	);
});
