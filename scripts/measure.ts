/**
 * How MOONDAY behaves for somebody who has used it for years: 5,000 messages in one conversation, 200 other
 * conversations, 5,000 memories, and check-ins and journal entries to match. Everything is invented, in a
 * database of its own that is thrown away. The replies are scripted, so what is measured is MOONDAY itself.
 *
 *     bun run build && bun run measure
 *
 * The numbers depend on the machine. What must not get worse whatever the machine is in
 * `e2e/budgets.spec.ts`, and all of it is explained in `docs/performance.md`.
 */
import '../src/cli/env-shim';
import { spawn } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { chromium, type Page } from '@playwright/test';

const DIRECTORY = '.pglite/test-measure';
const PORT = 5190;
const BASE = `http://127.0.0.1:${PORT}`;
const MESSAGES = 5_000;
const CONVERSATIONS = 200;
const MEMORIES = 5_000;
const CHECK_INS = 3_000;
const ENTRIES = 1_000;
const DAY = 24 * 60 * 60 * 1000;

process.env.DATABASE_URL = `pglite:./${DIRECTORY}`;
process.env.MOONDAY_FAKE_AI = '1';
process.env.ENCRYPTION_KEY ??= 'abcdefghijklmnopqrstuvwxyz123456';
const clean = () => {
	rmSync(DIRECTORY, { recursive: true, force: true });
	rmSync(`${DIRECTORY}.lock`, { force: true });
};

const WORDS =
	'river morning letter garden brother window coffee winter train music running kitchen doctor weekend project meeting harbour bicycle novel storm teacher neighbour ticket lantern bridge holiday sleep market painting summer'.split(
		' '
	);
const word = (seed: number) => WORDS[(seed * 7919) % WORDS.length];
const sentence = (seed: number, length = 14) =>
	Array.from({ length }, (_, index) => word(seed * 31 + index * index)).join(' ');

async function seed() {
	const { db, closeDatabase } = await import('../src/lib/server/db/client');
	const schema = await import('../src/lib/server/db/schema');
	const { getOrCreateLocalUser } = await import('../src/lib/server/db/queries/users');
	const { DEFAULT_CHARACTER_KEY } = await import('../src/lib/characters/builtin');
	const { resolveCharacter } = await import('../src/lib/server/characters/resolve');
	const { id: userId } = await getOrCreateLocalUser();
	const character = await resolveCharacter(userId, DEFAULT_CHARACTER_KEY);
	const now = Date.now();
	const inChunks = async <Row>(rows: Row[], insert: (chunk: Row[]) => Promise<unknown>) => {
		for (let start = 0; start < rows.length; start += 500)
			await insert(rows.slice(start, start + 500));
	};

	const conversations = await db
		.insert(schema.conversations)
		.values(
			Array.from({ length: CONVERSATIONS + 1 }, (_, index) => ({
				userId,
				activeCharacterId: character.id,
				title: `About ${sentence(index, 4)}`,
				createdAt: new Date(now - 5 * 365 * DAY),
				updatedAt: new Date(now - index * DAY)
			}))
		)
		.returning({ id: schema.conversations.id });
	const [long, ...others] = conversations;
	const message = (conversationId: string, index: number, at: number) => ({
		conversationId,
		role: index % 2 ? 'assistant' : 'user',
		content: `${sentence(index, 40)}.`,
		emotionLabel: index % 2 ? null : 'calm',
		moodScore: index % 2 ? null : 1,
		createdAt: new Date(at)
	});
	await inChunks(
		[
			...Array.from({ length: MESSAGES }, (_, index) =>
				message(long.id, index, now - (MESSAGES - index) * 60 * 60 * 1000)
			),
			...others.flatMap(({ id }, at) =>
				Array.from({ length: 20 }, (_, index) =>
					message(id, index, now - at * DAY - (20 - index) * 1000)
				)
			)
		],
		(chunk) => db.insert(schema.messages).values(chunk)
	);
	await inChunks(
		Array.from({ length: MEMORIES }, (_, index) => ({
			userId,
			type: index % 9 === 0 ? 'personal_goal' : 'preference',
			title: `${sentence(index, 3)} ${index}`,
			content: `${sentence(index, 18)} ${index}.`,
			importance: 1 + (index % 10),
			confidence: 0.9,
			updatedAt: new Date(now - index * 60_000)
		})),
		(chunk) => db.insert(schema.memories).values(chunk)
	);
	await inChunks(
		Array.from({ length: CHECK_INS }, (_, index) => ({
			userId,
			moodLabel: ['calm', 'tired', 'happy', 'anxious'][index % 4],
			moodScore: [2, -1, 4, -3][index % 4],
			note: sentence(index, 6),
			createdAt: new Date(now - index * 0.3 * DAY)
		})),
		(chunk) => db.insert(schema.moodLogs).values(chunk)
	);
	await inChunks(
		Array.from({ length: ENTRIES }, (_, index) => ({
			userId,
			kind: 'free' as const,
			day: new Date(now - index * DAY).toISOString().slice(0, 10),
			content: `${sentence(index, 120)}.`
		})),
		(chunk) => db.insert(schema.journalEntries).values(chunk)
	);
	// A conversation that grew has a recap by now. Without one, the first replies would wait for it.
	const { condenseConversation } = await import('../src/lib/server/conversations/summary');
	const { getConversation } = await import('../src/lib/server/db/queries/conversations');
	for (let before: string | null | undefined; ;) {
		await condenseConversation(userId, long.id);
		const covered = (await getConversation(userId, long.id))?.summaryThroughMessageId;
		if (covered === before) break;
		before = covered;
	}
	await closeDatabase();
	return { conversationId: long.id };
}

function serve() {
	return spawn('bun', ['server.mjs'], {
		env: { ...process.env, MOONDAY_CLI: '', MOONDAY_FAKE_AI: '1', PORT: String(PORT) },
		stdio: 'ignore'
	});
}

const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
const show = (label: string, value: string) => console.log(`  ${label.padEnd(58)} ${value}`);

async function timed(label: string, path: string, body?: unknown) {
	const samples: number[] = [];
	let size = 0;
	for (let run = 0; run < 5; run++) {
		const start = performance.now();
		const response = await fetch(`${BASE}${path}`, {
			method: body ? 'POST' : 'GET',
			headers: body ? { 'Content-Type': 'application/json', Origin: BASE } : {},
			body: body && JSON.stringify(body)
		});
		size = (await response.arrayBuffer()).byteLength;
		samples.push(performance.now() - start);
		if (!response.ok) throw new Error(`${path}: ${response.status}`);
	}
	show(
		label,
		`${median(samples).toFixed(0).padStart(6)} ms  ${(size / 1024).toFixed(0).padStart(6)} KB`
	);
}

/** From the request to the first word, with a provider that answers at once. */
async function firstWord(conversationId: string) {
	const samples: number[] = [];
	for (let run = 0; run < 5; run++) {
		const start = performance.now();
		const response = await fetch(`${BASE}/api/chat`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Origin: BASE },
			body: JSON.stringify({
				message: `What about the ${word(run)} and the garden?`,
				conversationId,
				stream: true
			})
		});
		const reader = response.body!.getReader();
		const decoder = new TextDecoder();
		let text = '';
		for (;;) {
			const { done, value } = await reader.read();
			text += decoder.decode(value);
			if (done || text.includes('"token"')) break;
		}
		samples.push(performance.now() - start);
		await reader.cancel();
		// Nobody writes again within the same second, and the recap of what was left behind comes in between.
		await Bun.sleep(1_500);
	}
	return `${samples[0].toFixed(0).padStart(6)} ms at first, then ${median(samples).toFixed(0)} ms`;
}

async function visit(
	page: Page,
	label: string,
	path: string,
	ready: (page: Page) => Promise<unknown>
) {
	const sizes = { js: 0, all: 0, requests: 0 };
	page.removeAllListeners('requestfinished');
	page.on('requestfinished', (request) => {
		sizes.requests++;
		void request
			.sizes()
			.then(({ responseBodySize }) => {
				sizes.all += responseBodySize;
				if (request.resourceType() === 'script') sizes.js += responseBodySize;
			})
			.catch(() => {});
	});
	const start = performance.now();
	await page.goto(`${BASE}${path}`);
	await ready(page);
	const took = performance.now() - start;
	await page.waitForTimeout(700);
	const { nodes, blocked } = await page.evaluate(() => ({
		nodes: document.querySelectorAll('*').length,
		blocked: (window as unknown as { blocked: number }).blocked
	}));
	show(
		label,
		`${took.toFixed(0).padStart(6)} ms  ${(sizes.js / 1024).toFixed(0).padStart(6)} KB script  ${String(sizes.requests).padStart(3)} requests  ${String(nodes).padStart(6)} elements  blocked ${blocked.toFixed(0)} ms`
	);
}

clean();
console.log('Writing five years of somebody’s life…');
const { conversationId } = await seed();
const server = serve();
try {
	const began = performance.now();
	while (
		!(await fetch(`${BASE}/api/health/live`).then(
			({ ok }) => ok,
			() => false
		))
	)
		await Bun.sleep(50);
	show('server is up', `${(performance.now() - began).toFixed(0).padStart(6)} ms`);

	console.log('\nThe server (median of five):');
	show('first word of a reply, 5,000 messages and memories', await firstWord(conversationId));
	await timed('open the chat (/api/conversations)', '/api/conversations');
	await timed(
		'one page of a conversation',
		`/api/conversations?conversationId=${conversationId}&limit=40`
	);
	await timed('all memories', '/api/memories');
	await timed('open goals', '/api/memories?ongoing=true&limit=5');
	await timed('search everything, a word that is everywhere', '/api/search', { query: 'harbour' });
	await timed('search everything, a word that is nowhere', '/api/search', { query: 'zzyzx' });
	await timed('possible patterns', '/api/insights?timeZone=UTC');
	await timed(
		'a month of the calendar',
		`/api/journal/calendar?month=${new Date().toISOString().slice(0, 7)}&timeZone=UTC`
	);
	await timed('the week', '/api/journal/weekly?timeZone=UTC');
	await timed('journal entries', '/api/journal/entries');
	await timed('a backup', '/api/export');

	console.log('\nThe browser (one visit each, nothing cached):');
	const browser = await chromium.launch({
		executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined
	});
	const pages: Array<[string, string, (page: Page) => Promise<unknown>]> = [
		[
			'home',
			'/',
			(page) =>
				page
					.getByRole('button', { name: /check-in|Breathe/ })
					.first()
					.waitFor()
		],
		['chat', '/chat', (page) => page.locator('.chat-message-row').last().waitFor()],
		['journal', '/journal', (page) => page.locator('[data-focus-id]').first().waitFor()],
		['memories', '/memories', (page) => page.locator('[data-memory-id]').first().waitFor()],
		['settings', '/settings', (page) => page.getByRole('heading', { level: 1 }).waitFor()],
		['privacy', '/privacy', (page) => page.getByRole('heading', { level: 3 }).first().waitFor()]
	];
	for (const [label, path, ready] of pages) {
		const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' });
		await context.addInitScript(() => {
			localStorage.setItem(
				'moonday_settings',
				JSON.stringify({ onboardingCompleted: true, proactiveCheckInsEnabled: false })
			);
			Object.assign(window, { blocked: 0 });
			// What a task takes beyond 50 ms is time in which nothing answers.
			new PerformanceObserver((list) => {
				for (const { duration } of list.getEntries()) {
					(window as unknown as { blocked: number }).blocked += duration - 50;
				}
			}).observe({ type: 'longtask', buffered: true });
		});
		await visit(await context.newPage(), label, path, ready);
		await context.close();
	}
	const memory = /VmRSS:\s+(\d+)/.exec(readFileSync(`/proc/${server.pid}/status`, 'utf8'))?.[1];
	show('\n  memory of the server', `${(Number(memory) / 1024).toFixed(0).padStart(6)} MB`);
	await browser.close();
} finally {
	server.kill();
	await Bun.sleep(500);
	clean();
}
