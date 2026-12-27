import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';

vi.mock('$env/dynamic/private', async (importOriginal) =>
	(await import('./helpers/env-mock')).mockPrivateEnv(
		(await importOriginal()) as { env: Record<string, string | undefined> },
		{ MOONDAY_FAKE_AI: '1' }
	)
);

import { POST as chat } from '../routes/api/chat/+server';
import { POST as recap } from '../routes/api/conversations/[id]/artifacts/+server';
import { createProviderError } from '../lib/server/ai/errors';
import { aiRouter } from '../lib/server/ai/router';
import { runInBackground, settleBackground } from '../lib/server/background';
import { loadConfig } from '../lib/server/config';
import { condenseConversation, recapConversation } from '../lib/server/conversations/summary';
import {
	estimateTokens,
	fitWindow,
	historyBudget,
	MAX_OPEN_MESSAGES,
	MIN_WINDOW_MESSAGES,
	tokensOf
} from '../lib/server/conversations/window';
import { closeDatabase, db } from '../lib/server/db/client';
import {
	branchConversation,
	createConversation,
	getConversation,
	type Message
} from '../lib/server/db/queries/conversations';
import { getMessagesSince } from '../lib/server/db/queries/messages';
import { getOrCreateLocalUser } from '../lib/server/db/queries/users';
import { conversations, messages } from '../lib/server/db/schema';

/** About 100 tokens, so 24 of them fill the budget. */
const PADDING = 'and a little more about how the evening went '.repeat(7);
const text = (index: number) => `Thought ${index} ${PADDING}`;

/** A conversation with `count` messages, alternating, one minute apart. */
async function conversationWith(count: number) {
	const { id: userId } = await getOrCreateLocalUser();
	const { id } = await createConversation({ userId, title: 'A long evening' });
	const rows =
		count === 0
			? []
			: await db
					.insert(messages)
					.values(
						Array.from({ length: count }, (_, index) => ({
							conversationId: id,
							role: index % 2 === 0 ? 'user' : 'assistant',
							content: text(index),
							createdAt: new Date(Date.UTC(2026, 0, 1, 8, index))
						}))
					)
					.returning();
	return { userId, id, rows };
}
const load = async (userId: string, id: string) => (await getConversation(userId, id))!;
const open = async (userId: string, id: string) =>
	getMessagesSince(id, (await load(userId, id)).summaryThroughMessageId, 1000);

describe('how much of a conversation goes along', () => {
	const messagesOf = (...sizes: number[]) =>
		sizes.map((size, index) => ({ id: index, content: 'x'.repeat(size) }));

	it('takes the newest messages that fit, in their order', () => {
		const list = messagesOf(350, 350, 350, 350, 350, 350);
		const budget = estimateTokens('x'.repeat(350)) * 5;
		expect(fitWindow(list, budget).map(({ id }) => id)).toEqual([1, 2, 3, 4, 5]);
		expect(fitWindow(list, 1_000_000)).toEqual(list);
		expect(fitWindow([], 100)).toEqual([]);
	});

	it('always takes the last few, however long they are', () => {
		const list = messagesOf(9000, 9000, 9000, 9000, 9000, 9000);
		expect(fitWindow(list, 10)).toHaveLength(MIN_WINDOW_MESSAGES);
	});

	it('can be configured, and says so when the value makes no sense', () => {
		expect(loadConfig({ MOONDAY_HISTORY_TOKENS: '8000' }).chat.historyTokens).toBe(8000);
		for (const value of ['lots', '-1', '20', '1e9']) {
			const { chat, warnings } = loadConfig({ MOONDAY_HISTORY_TOKENS: value });
			expect(chat.historyTokens).toBe(loadConfig({}).chat.historyTokens);
			expect(warnings.join()).toContain('MOONDAY_HISTORY_TOKENS');
		}
	});
});

describe.skipIf(!databaseAvailable)('the recap of a long conversation', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterAll(() => closeDatabase());

	const requests = () => vi.spyOn(aiRouter, 'generateChat');

	it('keeps only the last exchange once a service has refused it as too long', async () => {
		requests();
		const { userId, id, rows } = await conversationWith(6);
		await condenseConversation(userId, id, undefined, { wasTooMuch: true });
		expect((await open(userId, id)).map((message) => message.id)).toEqual(
			rows.slice(-3).map((message) => message.id)
		);
		// There is nothing left to take away from it.
		const before = await load(userId, id);
		await condenseConversation(userId, id, undefined, { wasTooMuch: true });
		expect((await load(userId, id)).summaryThroughMessageId).toBe(before.summaryThroughMessageId);
	});

	it('remembers what was too much, and moves on before the service refuses again', async () => {
		requests();
		const { userId, id } = await conversationWith(6);
		await condenseConversation(userId, id, undefined, { wasTooMuch: true });
		await db.insert(messages).values(
			Array.from({ length: 6 }, (_, index) => ({
				conversationId: id,
				role: index % 2 ? 'assistant' : 'user',
				content: 'We walked along the river and talked about the garden. '.repeat(20),
				createdAt: new Date(Date.now() + 1_000 * (index + 1))
			}))
		);
		await condenseConversation(userId, id);
		expect((await open(userId, id)).length).toBeLessThan(6);
	});

	it('leaves a short conversation alone', async () => {
		const generate = requests();
		const { userId, id } = await conversationWith(10);
		await condenseConversation(userId, id);
		expect(generate).not.toHaveBeenCalled();
		expect(await load(userId, id)).toMatchObject({ summary: null, summaryThroughMessageId: null });
	});

	it('loses nothing: every message is in the recap or goes along word for word', async () => {
		const generate = requests();
		const { userId, id, rows } = await conversationWith(40);
		const before = await load(userId, id);
		await condenseConversation(userId, id);

		const asked = JSON.stringify(generate.mock.calls[0]);
		const kept = await open(userId, id);
		const keptIds = new Set(kept.map((message: Message) => message.id));
		for (const row of rows) {
			const isCondensed = asked.includes(`${row.content.slice(0, 11)}`);
			expect([row.content.slice(0, 11), isCondensed !== keptIds.has(row.id)]).toEqual([
				row.content.slice(0, 11),
				true
			]);
		}
		expect(tokensOf(kept)).toBeLessThanOrEqual(historyBudget() / 2);
		const after = await load(userId, id);
		expect(after.summary).toContain('Thought 0');
		// Nothing the user did, so the list of conversations stays in its order.
		expect(after.updatedAt).toEqual(before.updatedAt);
	});

	it('catches up with a long conversation that has no recap, and skips nothing', async () => {
		const generate = requests();
		const { userId, id, rows } = await conversationWith(160);
		await condenseConversation(userId, id);
		const read = JSON.stringify(generate.mock.calls);
		const kept = new Set((await open(userId, id)).map((message: Message) => message.id));
		const lost = rows.filter(
			(row) => !kept.has(row.id) && !read.includes(row.content.slice(0, 12))
		);
		expect(lost.map(({ content }) => content.slice(0, 12))).toEqual([]);
		expect(generate.mock.calls.length).toBeGreaterThan(2);
		expect(tokensOf(await open(userId, id))).toBeLessThanOrEqual(historyBudget());
	});

	it('is made for very many short messages too, however few tokens they are', async () => {
		const { userId, id } = await conversationWith(0);
		await db.insert(messages).values(
			Array.from({ length: MAX_OPEN_MESSAGES + 50 }, (_, index) => ({
				conversationId: id,
				role: index % 2 === 0 ? 'user' : 'assistant',
				content: 'ok',
				createdAt: new Date(Date.UTC(2026, 0, 1, 8, index))
			}))
		);
		await condenseConversation(userId, id);
		expect((await load(userId, id)).summaryThroughMessageId).not.toBeNull();
		expect((await open(userId, id)).length).toBeLessThan(MAX_OPEN_MESSAGES);
	});

	it('loses nothing of very long messages, turn after turn', async () => {
		const { userId, id } = await conversationWith(0);
		const generate = requests();
		const long = (name: string, length: number) => `${name} ${'x'.repeat(length)}`;
		for (let turn = 0; turn < 6; turn++) {
			const response = await chat(
				apiEvent('POST', '/api/chat', {
					stream: false,
					conversationId: id,
					message: long(`Question-${turn}`, 4_900)
				})
			);
			expect(response.status).toBe(200);
			await settleBackground();
			const { summaryThroughMessageId: through } = await load(userId, id);
			const [, sent] = generate.mock.calls.findLast(([task]) => task === 'daily_chat')!;
			const read = JSON.stringify([
				sent.messages,
				...generate.mock.calls.filter(([task]) => task === 'conversation_summary')
			]);
			for (let earlier = 0; earlier <= turn; earlier++) {
				expect([turn, earlier, read.includes(`Question-${earlier}`)]).toEqual([
					turn,
					earlier,
					true
				]);
			}
			expect(turn < 2 || through !== null).toBe(true);
		}
	});

	it('goes along into a branch that begins after it', async () => {
		const { userId, id, rows } = await conversationWith(40);
		await condenseConversation(userId, id);
		const { summary, summaryThroughMessageId: through } = await load(userId, id);
		const reached = rows.findIndex((row) => row.id === through);

		const late = (await branchConversation(userId, id, rows.at(-1)!.id))!;
		expect(late.conversation.summary).toBe(summary);
		expect(late.conversation.summaryThroughMessageId).toBe(late.messages[reached].id);
		expect(late.messages[reached].content).toBe(rows[reached].content);

		const early = (await branchConversation(userId, id, rows[reached - 1].id))!;
		expect(early.conversation).toMatchObject({ summary: null, summaryThroughMessageId: null });
	});

	it('grows step by step and reads each part once', async () => {
		const generate = requests();
		const { userId, id } = await conversationWith(40);
		await condenseConversation(userId, id);
		const { summary, summaryThroughMessageId } = await load(userId, id);
		await condenseConversation(userId, id);
		expect(generate).toHaveBeenCalledTimes(1);

		await db.insert(messages).values(
			Array.from({ length: 20 }, (_, index) => ({
				conversationId: id,
				role: 'user',
				content: `Later ${text(index)}`,
				createdAt: new Date(Date.UTC(2026, 0, 2, 8, index))
			}))
		);
		await condenseConversation(userId, id);
		const second = JSON.stringify(generate.mock.calls[1]);
		expect(second).toContain('The recap so far');
		expect(second).not.toContain('User: Thought 0 ');
		const after = await load(userId, id);
		expect(after.summary).toContain(summary);
		expect(after.summaryThroughMessageId).not.toBe(summaryThroughMessageId);
	});

	it('waits when no service answers, and uses the user’s own words once the conversation was refused', async () => {
		requests().mockRejectedValue(new Error('unavailable'));
		const { userId, id } = await conversationWith(60);
		// Whatever is stored now is never read again, so nothing is.
		await condenseConversation(userId, id);
		expect((await load(userId, id)).summary).toBeNull();

		// As it is, no service takes it. A shorter one is better than none.
		await condenseConversation(userId, id, undefined, { wasTooMuch: true });
		const { summary } = await load(userId, id);
		expect(summary).toContain('Thought');
		expect(summary!.length).toBeLessThanOrEqual(2000);
		expect(tokensOf(await open(userId, id))).toBeLessThanOrEqual(historyBudget() / 2);
	});

	it('keeps what it told when only the user’s own words are added', async () => {
		const { userId, id, rows } = await conversationWith(60);
		const told = `Their sister Rana is coming on Friday. ${'She likes the sea. '.repeat(90)}`;
		await db
			.update(conversations)
			.set({ summary: told, summaryThroughMessageId: rows[1].id })
			.where(eq(conversations.id, id));
		requests().mockRejectedValue(new Error('unavailable'));
		await condenseConversation(userId, id, undefined, { wasTooMuch: true });
		const { summary } = await load(userId, id);
		expect(summary).toContain('Rana');
		expect(summary).toContain('Thought');
	});

	it('is not stored when the conversation changed while it was written', async () => {
		const { userId, id, rows } = await conversationWith(40);
		const generate = aiRouter.generateChat.bind(aiRouter);
		requests().mockImplementation(async (task, options) => {
			await db.update(messages).set({ content: 'Edited' }).where(eq(messages.conversationId, id));
			return generate(task, options) as never;
		});
		await condenseConversation(userId, id);
		expect(await load(userId, id)).toMatchObject({ summary: null, summaryThroughMessageId: null });
		expect(rows).toHaveLength(40);
	});

	it('grows as well when it was all too much for the model, or the next message would be, too', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		const { userId, id } = await conversationWith(40);
		const generate = aiRouter.generateChat.bind(aiRouter);
		requests().mockImplementation(async (task, options) => {
			if (task !== 'daily_chat') return generate(task, options);
			throw createProviderError({ provider: 'groq', status: 413, category: 'invalid_request' });
		});
		const refused = await chat(
			apiEvent('POST', '/api/chat', {
				stream: false,
				conversationId: id,
				message: 'Are you there?'
			})
		);
		expect((await refused.json()).error.code).toBe('CONTEXT_TOO_LARGE');
		await settleBackground();
		expect((await load(userId, id)).summary).toContain('Thought 0');
	});

	it('is made first when an edit far back has taken it away, so that the reply knows the older part', async () => {
		const { userId, id, rows } = await conversationWith(120);
		await condenseConversation(userId, id);
		const generate = requests();
		generate.mockClear();
		const edited = rows[80];
		const response = await chat(
			apiEvent('POST', '/api/chat', {
				stream: false,
				conversationId: id,
				replaces: null,
				editId: edited.id,
				message: 'Said differently'
			})
		);
		expect(response.status).toBe(200);
		const [, asked] = generate.mock.calls.find(([task]) => task === 'daily_chat')!;
		const [system, ...history] = asked.messages.map(({ content }) => content);
		expect(system).toContain('[Conversation Recap]');
		// It begins with the first thing that was said, and what comes after it goes along word for word.
		expect(system).toContain('Thought 0');
		const firstKept = rows.findIndex(({ content }) => content === history[0]);
		expect(firstKept).toBeGreaterThan(0);
		expect(system).toContain(`Thought ${firstKept - 2} `);
		expect(history.slice(0, -1)).toEqual(rows.slice(firstKept, 80).map(({ content }) => content));
		await settleBackground();
	});

	it('keeps nobody waiting for long, and not at all after "Stop"', async () => {
		// A model that would take for ever.
		const asked = requests().mockImplementation(
			(_task, { signal }) =>
				new Promise((_resolve, reject) =>
					signal!.addEventListener('abort', () => reject(new DOMException('', 'AbortError')))
				)
		);
		const slow = await conversationWith(60);
		await condenseConversation(slow.userId, slow.id, undefined, { patienceMs: 50 });
		expect(asked).toHaveBeenCalledTimes(1);
		// It has not read them, so it does not say it has.
		expect((await load(slow.userId, slow.id)).summary).toBeNull();
		// Nobody waits for the same a second time.
		await condenseConversation(slow.userId, slow.id, undefined, { patienceMs: 50 });
		expect(asked).toHaveBeenCalledTimes(1);

		const stopped = await conversationWith(60);
		const stop = new AbortController();
		const working = condenseConversation(stopped.userId, stopped.id, undefined, {
			signal: stop.signal
		});
		await vi.waitFor(() => expect(asked).toHaveBeenCalledTimes(2));
		stop.abort();
		await working;
		expect((await load(stopped.userId, stopped.id)).summary).toBeNull();
	});

	it('forgets nothing when it takes too long, and tells the reply what it can', async () => {
		const { userId, id } = await conversationWith(120);
		const generate = aiRouter.generateChat.bind(aiRouter);
		let isSlow = true;
		const asked = requests().mockImplementation((task, options) =>
			task === 'conversation_summary' && isSlow
				? Promise.reject(new DOMException('', 'TimeoutError'))
				: generate(task, options)
		);
		const send = async () => {
			asked.mockClear();
			const body = { stream: false, conversationId: id, message: 'Are you there?' };
			expect((await chat(apiEvent('POST', '/api/chat', body))).status).toBe(200);
			const [, reply] = asked.mock.calls.find(([task]) => task === 'daily_chat')!;
			const [system, ...history] = reply.messages.map(({ content }) => content);
			await settleBackground();
			return { system, first: Number(/^Thought (\d+) /.exec(history[0])?.[1] ?? NaN) };
		};
		const { system, first } = await send();
		// The newest go along word for word, and those before them as the user's own words, as far as there is room.
		expect(first).toBeGreaterThan(20);
		expect(system).toContain(`Thought ${first - 2 + (first % 2)} `);
		expect((await load(userId, id)).summary).toBeNull();

		isSlow = false;
		await send();
		expect((await load(userId, id)).summary).toContain('Thought 0');
		expect((await send()).system).toContain('Thought 0');
	});

	it('goes along with a message, and is dropped when an edit reaches into it', async () => {
		const { userId, id, rows } = await conversationWith(40);
		await condenseConversation(userId, id);
		const covered = (await load(userId, id)).summaryThroughMessageId;
		const generate = requests();
		const send = async (body: Record<string, unknown>) => {
			generate.mockClear();
			const response = await chat(
				apiEvent('POST', '/api/chat', {
					stream: false,
					conversationId: id,
					replaces: null,
					...body
				})
			);
			expect(response.status).toBe(200);
			await settleBackground();
			const [, options] = generate.mock.calls.find(([task]) => task === 'daily_chat')!;
			return options.messages.map(({ content }) => content);
		};

		const [system, ...history] = await send({ message: 'And one more thing' });
		expect(system).toContain('[Conversation Recap]');
		expect(system).toContain('Thought 0');
		const firstKept = rows[rows.findIndex((row) => row.id === covered) + 1];
		expect(history[0]).toBe(firstKept.content);
		expect(history.at(-1)).toBe('And one more thing');

		// Something recent: the recap still holds.
		const lastUserMessage = rows.findLast(({ role }) => role === 'user')!;
		const [afterRecent] = await send({ message: 'Said differently', editId: lastUserMessage.id });
		expect(afterRecent).toContain('[Conversation Recap]');
		expect((await load(userId, id)).summaryThroughMessageId).toBe(covered);

		// Something it covers: it would tell of what is gone.
		const [afterEarly] = await send({ message: 'Said differently', editId: rows[2].id });
		expect(afterEarly).not.toContain('[Conversation Recap]');
		expect(await load(userId, id)).toMatchObject({ summary: null, summaryThroughMessageId: null });
	});

	it('can be asked for, with or without a service, and is not stored then', async () => {
		const { userId, id } = await conversationWith(6);
		const answer = await recap(
			apiEvent('POST', `/api/conversations/${id}/artifacts`, undefined, { params: { id } })
		);
		expect((await answer.json()).summary).toContain('Thought 4');

		requests().mockRejectedValue(new Error('unavailable'));
		const conversation = await load(userId, id);
		expect(await recapConversation(conversation)).toContain('Thought 4');
		expect((await load(userId, id)).summary).toBeNull();

		const empty = await conversationWith(0);
		expect(await recapConversation(await load(empty.userId, empty.id))).toBeNull();
	});

	it('forgets how far it reached when that message is gone', async () => {
		const { userId, id } = await conversationWith(40);
		await condenseConversation(userId, id);
		const { summaryThroughMessageId } = await load(userId, id);
		await db.delete(messages).where(eq(messages.id, summaryThroughMessageId!));
		expect((await load(userId, id)).summaryThroughMessageId).toBeNull();
		await db.delete(conversations).where(eq(conversations.id, id));
		expect(await getConversation(userId, id)).toBeNull();
	});
});

describe('work in the background', () => {
	it('is waited for, including what it starts itself, but not for ever', async () => {
		const done: string[] = [];
		const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
		runInBackground('first', async () => {
			await pause(5);
			runInBackground('second', async () => {
				await pause(5);
				done.push('second');
			});
			done.push('first');
		});
		await settleBackground();
		expect(done).toEqual(['first', 'second']);

		let finish = () => {};
		runInBackground('stuck', () => new Promise<void>((resolve) => (finish = resolve)));
		const start = performance.now();
		await settleBackground(20);
		expect(performance.now() - start).toBeLessThan(1000);
		finish();
	});

	it('logs a failure and carries on', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		runInBackground('broken', async () => {
			throw new Error('no');
		});
		await settleBackground();
		expect(log).toHaveBeenCalled();
		log.mockRestore();
	});
});
