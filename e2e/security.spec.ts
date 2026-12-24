import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test, type Page } from '@playwright/test';
import { lastBubble, openNewConversation, send } from './helpers/live-chat';
import { seedSettings } from './helpers/settings-seed';

/** Collects everything the Content-Security-Policy blocks. */
async function watchPolicy(page: Page) {
	const blocked: string[] = [];
	await page.exposeFunction('__blocked', (entry: string) => void blocked.push(entry));
	await page.addInitScript(() => {
		document.addEventListener('securitypolicyviolation', (event) => {
			const report = (window as unknown as { __blocked: (entry: string) => void }).__blocked;
			report(`${event.effectiveDirective} ${event.blockedURI}`);
		});
	});
	return blocked;
}

test('every page works under the content security policy', async ({ page }) => {
	const blocked = await watchPolicy(page);
	await seedSettings(page);
	for (const path of ['/', '/chat', '/journal', '/memories', '/settings']) {
		const response = await page.goto(path, { waitUntil: 'networkidle' });
		const policy = response!.headers()['content-security-policy'];
		expect(policy).toContain("default-src 'none'");
		expect(policy).toMatch(/script-src 'self' 'nonce-[^']+'/);
		expect(policy).not.toMatch(/script-src[^;]*unsafe/);
	}
	expect(blocked).toEqual([]);
});

test('markup in a reply cannot run or load anything', async ({ page }) => {
	const blocked = await watchPolicy(page);
	await openNewConversation(page);
	// The scripted reply repeats the message, as a model talked into it might.
	await send(
		page,
		'<img src=x onerror=alert(1)> ![pixel](https://tracker.example/p.png) [a](javascript:alert(1))'
	);
	await expect(lastBubble(page)).toContainText('What is one small next step');

	await expect(lastBubble(page).locator('img[src*="tracker"]')).toHaveCount(0);
	await expect(lastBubble(page).locator('a[href^="javascript"]')).toHaveCount(0);
	expect(blocked).toEqual([]);
});

test('another website cannot read or change anything', async ({ page, baseURL }) => {
	const site = createServer((_, response) => {
		response.setHeader('Content-Type', 'text/html');
		response.end('<h1>Somewhere else</h1>');
	});
	await new Promise<void>((resolve) => site.listen(0, '127.0.0.1', resolve));
	try {
		await page.goto(`http://127.0.0.1:${(site.address() as AddressInfo).port}/`);
		const outcome = await page.evaluate(async (target) => {
			const attempt = (path: string, init?: RequestInit) =>
				fetch(target + path, init).then(
					(response) => `answered ${response.status}`,
					() => 'blocked'
				);
			return {
				read: await attempt('/api/memories'),
				change: await attempt('/api/memories', {
					method: 'DELETE',
					// A form-like type is sent without asking first.
					headers: { 'Content-Type': 'text/plain' },
					body: '{"clearAll":true}'
				}),
				simplePost: await fetch(target + '/api/conversations', {
					method: 'POST',
					mode: 'no-cors',
					body: '{}'
				}).then((response) => response.type)
			};
		}, baseURL!);
		expect(outcome).toEqual({ read: 'blocked', change: 'blocked', simplePost: 'opaque' });
	} finally {
		site.close();
	}
});

test('the profile form can be saved', async ({ page }) => {
	await seedSettings(page);
	await page.goto('/settings');
	await page.getByLabel('User Name').fill('Rowan');
	await page.getByRole('button', { name: 'Save Profile Settings' }).click();
	await expect(page.getByText('Profile updated successfully!')).toBeVisible();
	await page.reload();
	await expect(page.getByLabel('User Name')).toHaveValue('Rowan');
});
