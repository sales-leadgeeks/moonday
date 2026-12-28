import { randomUUID } from 'node:crypto';
import { asc, eq } from 'drizzle-orm';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiEvent } from './helpers/api-event';
import { databaseAvailable } from './helpers/database';

/**
 * Words that were meant for the model on this machine, in an installation where that model is no longer set up, and where two
 * online services are. And who gets a day when a reflection is written: whoever the page names, and nobody else.
 */
vi.mock('$env/dynamic/private', async (importOriginal) =>
	(await import('./helpers/env-mock')).mockPrivateEnv(
		(await importOriginal()) as { env: Record<string, string | undefined> },
		{
			OLLAMA_BASE_URL: '',
			OLLAMA_MODEL: '',
			DEFAULT_AI_PROVIDER: 'groq',
			DEFAULT_AI_MODEL: 'openai/gpt-oss-20b',
			GROQ_API_KEY: 'a-groq-key',
			ANTHROPIC_API_KEY: 'a-claude-key',
			ENABLE_VECTOR_SEARCH: 'false'
		}
	)
);

import { settleBackground } from '../lib/server/background';
import { closeDatabase, db } from '../lib/server/db/client';
import { branchConversation, listConversations } from '../lib/server/db/queries/conversations';
import { isAnyKeptLocal } from '../lib/server/db/queries/kept-local';
import { conversations, messages, moodLogs, users } from '../lib/server/db/schema';
import { describeAiOffer } from '../lib/server/privacy';
import { resetRateLimits } from '../lib/server/rateLimiter';
import { dayIn } from '../lib/time/day';
import { POST as chat } from '../routes/api/chat/+server';
import { GET as day } from '../routes/api/journal/days/[day]/+server';
import { GET as week } from '../routes/api/journal/weekly/+server';
import { POST as narrate } from '../routes/api/journal/weekly/narrative/+server';
import { POST as reflect } from '../routes/api/reflections/+server';
import { POST as transcribe } from '../routes/api/transcribe/+server';
import { localOwner } from '../lib/server/auth/current-user';

const GROQ = 'https://api.groq.com';
const CLAUDE = 'https://api.anthropic.com';
const timeZone = 'Asia/Jakarta';

const fetchSpy = vi.spyOn(globalThis, 'fetch');
/** Whoever got something outside of this machine. Ollama is looked for at its usual address, and nobody is there. */
const asked = () =>
	new Set(
		fetchSpy.mock.calls
			.map(([input]) => new URL(String(input)))
			.filter(({ hostname }) => hostname !== '127.0.0.1')
			.map(({ origin }) => origin)
	);

let userId: string;
beforeEach(async () => {
	if (!databaseAvailable) return;
	vi.spyOn(console, 'warn').mockImplementation(() => {});
	vi.spyOn(console, 'error').mockImplementation(() => {});
	resetRateLimits();
	fetchSpy.mockReset();
	// What they would say does not matter here, only who was asked.
	fetchSpy.mockImplementation(async (input) => {
		if (new URL(String(input)).hostname === '127.0.0.1') throw new TypeError('fetch failed');
		return new Response('{}', { status: 401 });
	});
	await db.delete(users);
	userId = (await localOwner()).id;
});
afterAll(() => closeDatabase());

/** A conversation in which each message was written by, or meant for, somebody. */
async function talk(...said: Array<[role: 'user' | 'assistant', provider: string | null]>) {
	const [conversation] = await db.insert(conversations).values({ userId }).returning();
	const start = Date.now() - 60_000;
	const ids = said.map(() => randomUUID());
	const stored = await db
		.insert(messages)
		.values(
			said.map(([role, provider], index) => ({
				id: ids[index],
				// As every version stores it.
				replyToId: role === 'assistant' ? ids[index - 1] : null,
				conversationId: conversation.id,
				role,
				provider,
				content: `The boat leaves at ${index}.`,
				createdAt: new Date(start + index * 1000)
			}))
		)
		.returning();
	return { id: conversation.id, stored };
}

async function send(body: Record<string, unknown>) {
	const response = await chat(apiEvent('POST', '/api/chat', { message: 'It is late.', ...body }));
	const text = await response.text();
	await settleBackground();
	return `${response.status} ${text}`;
}

describe.skipIf(!databaseAvailable)('words that were meant for the local model', () => {
	it.each([
		[
			'after it answered, in a version whose questions named nobody',
			[
				['user', null],
				['assistant', 'ollama']
			]
		],
		[
			'when it never answered',
			[
				['assistant', null],
				['user', 'ollama']
			]
		]
	] as const)('go to nobody else, %s', async (_when, said) => {
		const { id } = await talk(...said.map(([role, who]) => [role, who] as ['user', string | null]));
		expect(await send({ conversationId: id })).toContain('Ollama');
		expect(asked()).toEqual(new Set());

		// The message that was just stored says so, too. Edited, and with every reply gone, it still does.
		const [first] = await db
			.select()
			.from(messages)
			.where(eq(messages.conversationId, id))
			.orderBy(asc(messages.createdAt));
		await db.delete(messages).where(eq(messages.role, 'assistant'));
		const [left] = await db.select().from(messages).where(eq(messages.conversationId, id)).limit(1);
		await send({ conversationId: id, editId: (left ?? first).id, message: 'It is later.' });
		expect(asked()).toEqual(new Set());

		// A choice for whatever is said anywhere is none for these words, until somebody chooses otherwise here.
		await send({ conversationId: id, provider: 'groq' });
		expect(asked()).toEqual(new Set());
		await send({ conversationId: id, provider: 'groq', isChosenHere: true });
		expect(asked()).toContain(GROQ);
	});

	it('stay with it in a branch, and the browser is told', async () => {
		const { id, stored } = await talk(['user', 'ollama'], ['assistant', 'ollama']);
		const branch = await branchConversation(userId, id, stored[0].id);
		const listed = await listConversations(userId);
		expect(listed.map(({ isKeptLocal }) => isKeptLocal)).toEqual([true, true]);
		await send({ conversationId: branch!.conversation.id });
		expect(asked()).toEqual(new Set());
	});

	it('are over once somebody else has answered', async () => {
		const { id } = await talk(['assistant', 'ollama'], ['user', 'groq'], ['assistant', 'groq']);
		expect(await isAnyKeptLocal(userId, [id])).toBe(false);
		await send({ conversationId: id });
		expect(asked()).toContain(GROQ);
	});

	it('are told apart from those that were left to the usual service', async () => {
		const { id } = await talk(['assistant', null]);
		await send({ conversationId: id });
		const said = await db.select().from(messages).where(eq(messages.conversationId, id));
		expect(said.find(({ role }) => role === 'user')?.provider).toBe('groq');
	});

	it('do not begin because the local model stepped in for a moment', async () => {
		// Nobody was chosen, the usual service refused, and the router asked whoever was left.
		const { id } = await talk(['user', 'groq'], ['assistant', 'ollama']);
		expect(await isAnyKeptLocal(userId, [id])).toBe(false);
		await send({ conversationId: id });
		expect(asked()).toContain(GROQ);
	});

	it('say nothing about the conversations of other people', async () => {
		const { id } = await talk(['user', 'ollama']);
		expect(await isAnyKeptLocal(userId, [id])).toBe(true);
		expect(await isAnyKeptLocal(randomUUID(), [id])).toBe(false);
	});

	it('are not dictated through an online service', async () => {
		const dictate = async (fields: Record<string, string>) => {
			const form = new FormData();
			form.append('audio', new File([Buffer.from('1a45dfa3' + '00'.repeat(60), 'hex')], 'a.webm'));
			for (const [name, value] of Object.entries(fields)) form.append(name, value);
			const event = apiEvent('POST', '/api/transcribe');
			const request = new Request('http://localhost/api/transcribe', {
				method: 'POST',
				body: form
			});
			return (await transcribe({ ...event, request } as typeof event)).status;
		};
		const kept = await talk(['user', 'ollama']);
		const other = await talk(['assistant', 'groq']);
		expect(await dictate({ conversationId: kept.id })).toBe(409);
		expect(await dictate({ conversationId: kept.id, provider: 'groq' })).toBe(409);
		expect(await dictate({ conversationId: other.id, provider: 'ollama' })).toBe(409);
		expect(asked()).toEqual(new Set());
		await dictate({ conversationId: other.id });
		expect(asked()).toEqual(new Set([GROQ]));
		expect(
			await dictate({ conversationId: kept.id, provider: 'groq', isChosenHere: 'true' })
		).not.toBe(409);
	});
});

describe.skipIf(!databaseAvailable)('a reflection on a day', () => {
	const today = dayIn(timeZone, new Date());
	const write = async (provider?: string) => {
		fetchSpy.mockClear();
		const response = await reflect(
			apiEvent('POST', '/api/reflections', { date: today, timeZone, provider })
		);
		expect(response.status).toBeGreaterThanOrEqual(400);
		return asked();
	};

	it('is written by whoever the page names, and by nobody in their place', async () => {
		await db.insert(moodLogs).values({ userId, moodLabel: 'Tired', moodScore: -1 });
		expect(describeAiOffer()).toMatchObject({ usual: 'groq', deeper: 'claude' });
		expect(await write()).toEqual(new Set([CLAUDE]));
		expect(await write('groq')).toEqual(new Set([GROQ]));
	});

	it('stays here when some of the day was meant to stay', async () => {
		await talk(['user', 'ollama']);
		const response = await day(
			apiEvent('GET', `/api/journal/days/${today}?timeZone=${timeZone}`, undefined, {
				params: { day: today }
			})
		);
		expect(await response.json()).toMatchObject({ isKeptLocal: true });
		expect(await write()).toEqual(new Set());
		expect(await write('claude')).toEqual(new Set([CLAUDE]));
	});
});

describe.skipIf(!databaseAvailable)('the numbers of a week', () => {
	const where = '?timeZone=UTC';
	const ask = async (provider?: string) => {
		fetchSpy.mockClear();
		const url = `/api/journal/weekly/narrative${where}${provider ? `&provider=${provider}` : ''}`;
		expect((await narrate(apiEvent('POST', url))).status).toBe(200);
		return asked();
	};
	const isKeptLocal = async () =>
		(await (await week(apiEvent('GET', `/api/journal/weekly${where}`))).json()).emotionSummary
			.isKeptLocal;
	// In the middle of a week, so that none ends while this runs.
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-23T12:00:00Z') });
	});
	afterEach(() => vi.useRealTimers());
	const feel = (emotionLabel: string) => db.update(messages).set({ emotionLabel, moodScore: 1 });

	it('go to whoever the page names, and to nobody in their place', async () => {
		await db.insert(moodLogs).values(
			[1, 2, 3, 4].map((moodScore) => ({
				userId,
				moodLabel: 'Calm',
				moodScore,
				createdAt: new Date()
			}))
		);
		expect(await isKeptLocal()).toBe(false);
		expect(await ask()).toEqual(new Set([CLAUDE]));
		expect(await ask('groq')).toEqual(new Set([GROQ]));
	});

	it('stay here when some of them come from words that were meant to stay', async () => {
		await talk(['user', 'ollama'], ['user', 'ollama'], ['user', 'ollama'], ['user', 'ollama']);
		await feel('calm');
		expect(await isKeptLocal()).toBe(true);
		expect(await ask()).toEqual(new Set());
		expect(await ask('claude')).toEqual(new Set([CLAUDE]));
	});
});
