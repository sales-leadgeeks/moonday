import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { lastBubble, openNewConversation, send } from './helpers/live-chat';
import { seedSettings } from './helpers/settings-seed';

/**
 * WCAG 2.2 AA, as far as a machine can tell: every page and every main dialog, in both themes, on a desktop
 * and on a phone. What it cannot tell (whether a text makes sense, whether an order is a good one) is in
 * `docs/accessibility.md`.
 */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const today = () => new Intl.DateTimeFormat('sv-SE').format(new Date());

const PAGES: Record<string, string> = {
	Home: '/',
	Chat: '/chat',
	Journal: '/journal',
	Day: `/journal/day/${today()}`,
	Write: '/journal/write',
	'Guided reflection': '/journal/reflect/feeling',
	Memories: '/memories',
	Settings: '/settings',
	Character: '/settings/characters/new',
	Privacy: '/privacy',
	'Not found': '/nowhere'
};

/** Dialogs and other states, and how to get there. */
const STATES: Record<string, { path: string; open: (page: Page) => Promise<void> }> = {
	'Search and commands': {
		path: '/memories',
		open: async (page) => {
			await page.keyboard.press('Control+k');
			await page.getByRole('combobox', { name: /find your words/ }).fill('rain');
			await expect(page.getByRole('dialog').getByRole('status')).toContainText('found');
		}
	},
	Breathing: {
		path: '/',
		open: (page) => page.getByRole('button', { name: 'Breathe with me' }).first().click()
	},
	Support: {
		path: '/chat',
		open: (page) => page.getByRole('button', { name: 'Need a person right now?' }).click()
	},
	'Conversation list': {
		path: '/chat',
		open: async (page) => {
			const opener = page.getByRole('button', { name: 'Open conversation history' });
			if (await opener.isVisible()) await opener.click();
		}
	},
	'Companion context': {
		path: '/chat',
		open: async (page) => {
			const direct = page.getByRole('button', { name: 'Open companion context' });
			if (await direct.isVisible()) return direct.click();
			await page.getByRole('button', { name: 'More chat actions' }).click();
			await page.getByRole('menuitem', { name: 'Companion context' }).click();
		}
	},
	'Attachment menu': {
		path: '/chat',
		open: (page) => page.getByRole('button', { name: /^Add an image, link/ }).click()
	},
	'New memory': {
		path: '/memories',
		open: (page) => page.getByRole('button', { name: 'Add something yourself' }).click()
	},
	'Deleting everything': {
		path: '/privacy',
		open: async (page) => {
			await page.getByRole('button', { name: 'Delete everything' }).click();
			await expect(page.getByRole('alertdialog')).toBeVisible();
		}
	}
};

/** Once per worker is enough: something of every kind, so that no page is empty. */
async function fill(page: Page) {
	const post = (path: string, data: object) => page.request.post(path, { data });
	await post('/api/mood', {
		moodLabel: 'calm',
		moodScore: 2,
		energyLevel: 3,
		stressLevel: 2,
		note: 'Rain'
	});
	await post('/api/journal/entries', {
		kind: 'free',
		day: today(),
		title: 'Rain',
		content: 'All day.'
	});
	await post('/api/reflections', { date: today() });
	await post('/api/memories', {
		type: 'preference',
		title: 'Rain',
		content: 'Likes the sound of rain.',
		importance: 5,
		confidence: 0.9
	});
}

async function openPage(page: Page, path: string) {
	await page.goto(path);
	await page.waitForLoadState('networkidle');
	await page.evaluate(() => {
		for (const part of document.querySelectorAll('details')) part.open = true;
	});
}

async function expectNoViolations(page: Page) {
	// Colours are measured when nothing is fading in any more.
	await page.evaluate(() =>
		Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {})))
	);
	const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
	expect(
		violations.flatMap(({ id, nodes }) =>
			nodes.map(({ html, failureSummary }) => ({ id, html: html.slice(0, 200), failureSummary }))
		)
	).toEqual([]);
}

test.describe('accessibility', () => {
	// A `reducedMotion` of its own next to this is ignored.
	test.use({ contextOptions: { reducedMotion: 'reduce' } });
	let isFilled = false;
	test.beforeEach(async ({ page }) => {
		if (isFilled) return;
		await fill(page);
		isFilled = true;
	});

	for (const theme of ['dark', 'light'] as const) {
		for (const [name, path] of Object.entries(PAGES)) {
			test(`${name} has no findings (${theme})`, async ({ page }) => {
				await seedSettings(page, { theme });
				await openPage(page, path);
				await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
				await expect(page).toHaveTitle(/\S/);
				await expectNoViolations(page);
			});
		}
		for (const [name, { path, open }] of Object.entries(STATES)) {
			test(`${name} has no findings (${theme})`, async ({ page }) => {
				await seedSettings(page, { theme });
				await openPage(page, path);
				await open(page);
				await expectNoViolations(page);
			});
		}
	}

	test('a conversation has no findings', async ({ page }) => {
		await seedSettings(page);
		await openNewConversation(page);
		await send(page, 'I am tired of the rain, and hopeful about spring.');
		await expect(lastBubble(page)).toContainText('What is one small next step');
		await expectNoViolations(page);
	});

	test('every page has a title of its own', async ({ page }) => {
		await seedSettings(page);
		const titles: string[] = [];
		for (const path of Object.values(PAGES)) {
			await page.goto(path);
			titles.push(await page.title());
		}
		expect(new Set(titles).size).toBe(titles.length);
	});

	for (const [name, path] of Object.entries(PAGES)) {
		test(`${name} can be used with the keyboard alone, and shows where one is`, async ({
			page
		}) => {
			await seedSettings(page);
			await openPage(page, path);
			const problems = new Set<string>();
			let isBack = false;
			for (let step = 0; step < 120 && !isBack; step++) {
				await page.keyboard.press('Tab');
				const found = await page.evaluate(async () => {
					// The mark may take a frame to appear.
					await new Promise((resolve) =>
						requestAnimationFrame(() => requestAnimationFrame(resolve))
					);
					const element = document.activeElement as HTMLElement | null;
					await Promise.all(element?.getAnimations().map(({ finished }) => finished) ?? []);
					if (!element || element === document.body) return { isBack: true, problem: null };
					const isKnown = element.dataset.seen === 'yes';
					element.dataset.seen = 'yes';
					const label = `${element.tagName} ${element.getAttribute('aria-label') ?? element.textContent?.trim().slice(0, 40)}`;
					// The mark may be around the field instead of on it.
					const isMarked = (node: HTMLElement | null, levels: number): boolean => {
						if (!node || levels === 0) return false;
						const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(node);
						if (outlineStyle !== 'none' && parseFloat(outlineWidth) >= 2) return true;
						if (levels === 3 && boxShadow.includes('0px 0px 0px')) return true;
						return node.matches(':focus-within') && node.parentElement
							? isMarked(node.parentElement, levels - 1)
							: false;
					};
					const place = () => {
						const { left, top, width, height } = element.getBoundingClientRect();
						const x = left + width / 2;
						const y = top + height / 2;
						const above = document.elementFromPoint(x, y);
						const isSeen =
							above &&
							(element.contains(above) || above.contains(element) || above.closest('label'));
						return { x, y, isCovered: !isSeen };
					};
					// What scrolls it into view may take a few frames.
					let { x, y, isCovered } = place();
					for (let frame = 0; frame < 30 && isCovered; frame++) {
						await new Promise((resolve) => requestAnimationFrame(resolve));
						({ x, y, isCovered } = place());
					}
					const problem = !isMarked(element, 3)
						? `no focus mark: ${label}`
						: isCovered
							? `out of sight: ${label} at ${Math.round(x)}, ${Math.round(y)}`
							: null;
					return { isBack: isKnown, problem };
				});
				isBack = found.isBack;
				if (found.problem) problems.add(found.problem);
			}
			expect([...problems]).toEqual([]);
			expect(isBack).toBe(true);
		});

		test(`${name} fits 320 pixels, and a window at 200%`, async ({ page }) => {
			await seedSettings(page);
			for (const size of [
				{ width: 320, height: 640 },
				{ width: 640, height: 400 }
			]) {
				await page.setViewportSize(size);
				await openPage(page, path);
				const wide = await page.evaluate(() => {
					const main = document.querySelector('main') ?? document.documentElement;
					if (main.scrollWidth <= main.clientWidth) return [];
					return [...main.querySelectorAll<HTMLElement>('*')]
						.filter((node) => node.getBoundingClientRect().right > innerWidth + 1)
						.map((node) => `${node.tagName} ${node.className}`.slice(0, 120));
				});
				expect(wide).toEqual([]);
			}
		});
	}

	test('nothing keeps moving for those who asked for less motion', async ({ page }) => {
		await seedSettings(page);
		for (const path of ['/', '/chat', '/journal', '/memories']) {
			await openPage(page, path);
			await page.waitForTimeout(500);
			expect(
				await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
			).toBe(true);
			await expect(page.locator('[data-moon-running="true"]')).toHaveCount(0);
			const moving = await page.evaluate(() =>
				document
					.getAnimations()
					.filter(({ playState }) => playState === 'running')
					.map((animation) => (animation as CSSAnimation).animationName ?? 'script')
			);
			expect(moving, path).toEqual([]);
		}
	});
});

test('a menu works with the arrow keys and gives the focus back', async ({ page }) => {
	await seedSettings(page);
	await openPage(page, '/chat');
	const opener = page.getByRole('button', { name: /^Add an image, link/ });
	const items = page.getByRole('menu').locator('[role^="menuitem"]').filter({ visible: true });
	// Before the page has taken over, nobody listens yet.
	await expect(async () => {
		await opener.focus();
		await page.keyboard.press('Enter');
		await expect(items.first()).toBeFocused({ timeout: 500 });
	}).toPass();
	await page.keyboard.press('ArrowDown');
	await expect(items.nth(1)).toBeFocused();
	await page.keyboard.press('End');
	await expect(items.last()).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(items.first()).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(items.first()).toBeHidden();
	await expect(opener).toBeFocused();
});

test('a dialog keeps the focus, asks before it deletes, and lets go of it', async ({ page }) => {
	await seedSettings(page);
	await openPage(page, '/privacy');
	const opener = page.getByRole('button', { name: 'Delete everything' });
	await opener.focus();
	await page.keyboard.press('Enter');
	const dialog = page.getByRole('alertdialog');
	// Enter alone must not delete anything.
	await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
	for (let step = 0; step < 6; step++) {
		await page.keyboard.press('Tab');
		// The browser may stop at its own controls in between, but never at the page behind.
		const isBehind = await page.evaluate(() => {
			const { activeElement } = document;
			return activeElement !== document.body && !activeElement?.closest('dialog');
		});
		expect(isBehind).toBe(false);
	}
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(opener).toBeFocused();
});

test('a reply is announced once, when it is complete', async ({ page }) => {
	await seedSettings(page);
	await openNewConversation(page);
	await page.evaluate(() => {
		const heard: string[] = [];
		Object.assign(window, { heard });
		new MutationObserver((changes) => {
			for (const { target } of changes) {
				const region = (target instanceof Element ? target : target.parentElement)?.closest(
					'[role="status"], [aria-live="polite"], [aria-live="assertive"], [role="alert"]'
				);
				const text = region?.textContent?.trim();
				if (text && heard.at(-1) !== text) heard.push(text);
			}
		}).observe(document.body, { subtree: true, childList: true, characterData: true });
	});
	await send(page, 'Hello there');
	await expect(lastBubble(page)).toContainText('What is one small next step');
	const heard = () => page.evaluate(() => (window as unknown as { heard: string[] }).heard);
	await expect
		.poll(async () => (await heard()).filter((text) => / said: /.test(text)).length)
		.toBe(1);
	// The words do not come one by one.
	expect((await heard()).length).toBeLessThan(6);
});

test('an error stays until it has been seen', async ({ page }) => {
	await seedSettings(page);
	await page.goto('/memories');
	await page.waitForLoadState('networkidle');
	await page.route('**/api/memories', (route) =>
		route.request().method() === 'POST' ? route.abort() : route.fallback()
	);
	await page.getByRole('button', { name: 'Add something yourself' }).click();
	await page.getByRole('textbox', { name: /^Title/ }).fill('Rain');
	await page
		.getByRole('textbox', { name: /^(What|Content|Detail)/ })
		.first()
		.fill('Likes rain.');
	await page.getByRole('button', { name: 'Remember this' }).click();
	const notice = page.locator('[popover]');
	await expect(notice).toBeVisible();
	await page.waitForTimeout(7_000);
	await expect(notice).toBeVisible();
	// A dialog that is opened after it does not cover it, because a click there is still taken for the notice.
	const { x, y, width, height } = (await notice.boundingBox())!;
	const inside = { x: x + 16, y: y + 16, width: width - 32, height: height - 32 };
	const before = await page.screenshot({ clip: inside });
	await page.keyboard.press('Control+K');
	await expect(page.getByRole('dialog')).toBeVisible();
	expect((await page.screenshot({ clip: inside })).equals(before)).toBe(true);
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toBeHidden();
	await notice.getByRole('button').click();
	await expect(notice).toBeHidden();
});
