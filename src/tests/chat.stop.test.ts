import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import { closeDatabase, db } from '../lib/server/db/client';
import { createUser } from '../lib/server/db/queries/users';
import { conversations, messages } from '../lib/server/db/schema';
import { startReply, stopReply } from '../lib/server/chat/running';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';

const writer = vi.hoisted(() => ({ words: 0, wait: 20 }));
vi.mock('$lib/server/ai/router', () => ({
	aiRouter: {
		route: () => ({ provider: 'groq', model: 'test' }),
		generateChat: async (task: string, options: { signal?: AbortSignal }) => {
			if (task === 'emotional_reason') {
				return { content: '{"primaryEmotion":"calm","moodScore":1}', provider: 'groq', model: 'm' };
			}
			if (task !== 'daily_chat') return { content: 'About tea', provider: 'groq', model: 'm' };
			// As slow as it began, whoever comes after it.
			const { wait } = writer;
			return (async function* () {
				for (writer.words = 0; writer.words < 10;) {
					options.signal?.throwIfAborted();
					await new Promise((resolve) => setTimeout(resolve, wait));
					writer.words += 1;
					yield `word${writer.words} `;
				}
				return { content: 'All of it.', provider: 'groq', model: 'm' };
			})();
		}
	}
}));

import { POST as chat } from '../routes/api/chat/+server';
import { POST as stop } from '../routes/api/chat/stop/+server';

describe('who may stop a reply', () => {
	it('stops the reply of its own user only, also when "Stop" comes first', async () => {
		const [mine, theirs, id] = Array.from({ length: 3 }, () => crypto.randomUUID());
		const reply = startReply(mine, id);
		await stopReply(theirs, id);
		expect(reply.isCancelled()).toBe(false);
		const stopped = stopReply(mine, id);
		expect(reply.isCancelled()).toBe(true);
		reply.dispose();
		await stopped;

		const early = crypto.randomUUID();
		await stopReply(mine, early);
		const late = [startReply(theirs, early), startReply(mine, early)];
		expect(late.map((scope) => scope.isCancelled())).toEqual([false, true]);
		for (const scope of late) scope.dispose();
	});
});

describe.skipIf(!databaseAvailable)('stopping a reply', () => {
	let conversationId: string;
	const stored = async () =>
		(
			await db
				.select({ role: messages.role })
				.from(messages)
				.where(eq(messages.conversationId, conversationId))
				.orderBy(messages.createdAt)
		).map(({ role }) => role);
	const begin = async () => {
		const replyId = crypto.randomUUID();
		const response = await chat(
			apiEvent('POST', '/api/chat', { conversationId, message: 'Hello', stream: true, replyId })
		);
		const reader = response.body!.getReader();
		await vi.waitFor(() => expect(writer.words).toBeGreaterThan(1));
		return { replyId, reader };
	};
	const wholeReply = () => new Promise((resolve) => setTimeout(resolve, writer.wait * 14));

	beforeAll(async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		await createUser({ displayName: 'Stopper' });
	});
	beforeEach(async () => {
		writer.words = 0;
		const { getOrCreateLocalUser } = await import('../lib/server/db/queries/users');
		const user = await getOrCreateLocalUser();
		const [conversation] = await db
			.insert(conversations)
			.values({ userId: user.id, title: 'Tea' })
			.returning();
		conversationId = conversation.id;
	});
	afterAll(async () => {
		vi.restoreAllMocks();
		await closeDatabase();
	});

	it('ends it, and stores nothing of it', async () => {
		const { replyId } = await begin();
		const { status } = await stop(apiEvent('POST', '/api/chat/stop', { replyId }));
		expect(status).toBe(204);
		const words = writer.words;
		await wholeReply();
		expect(writer.words).toBeLessThanOrEqual(words + 1);
		expect(await stored()).toEqual(['user']);
	});

	it('is what asking again does to the attempt before, or it would replace the answer one has read', async () => {
		const replies = () =>
			db
				.select({ id: messages.id, role: messages.role, replyToId: messages.replyToId })
				.from(messages)
				.where(eq(messages.conversationId, conversationId))
				.orderBy(messages.createdAt);
		writer.wait = 60;
		await begin();
		writer.wait = 5;
		const [{ id: rerollId }] = await replies();
		const again = { conversationId, rerollId, message: 'Hello', stream: true };
		expect(await (await chat(apiEvent('POST', '/api/chat', again))).text()).toContain('"stored"');
		const read = await replies();
		expect(read).toMatchObject([{ role: 'user' }, { role: 'assistant', replyToId: rerollId }]);
		await new Promise((resolve) => setTimeout(resolve, 60 * 14));
		expect(await replies()).toEqual(read);
		writer.wait = 20;
	});

	it('is not what happens when a page is closed or reloaded', async () => {
		const { reader } = await begin();
		await reader.cancel();
		await vi.waitFor(async () => expect(await stored()).toEqual(['user', 'assistant']), 3_000);
	});
});
