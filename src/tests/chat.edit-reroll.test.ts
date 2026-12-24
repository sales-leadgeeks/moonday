import { afterAll, describe, expect, it, vi } from 'vitest';
import { asc, eq } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';

vi.mock('$env/dynamic/private', async (importOriginal) =>
	(await import('./helpers/env-mock')).mockPrivateEnv(
		(await importOriginal()) as { env: Record<string, string | undefined> },
		{ MOONDAY_FAKE_AI: '1' }
	)
);

import { POST as chat } from '../routes/api/chat/+server';
import { POST as createConversation } from '../routes/api/conversations/+server';
import { DELETE as removeConversation } from '../routes/api/conversations/[id]/+server';
import { aiRouter } from '../lib/server/ai/router';
import { persistCompletedAssistantTurn } from '../lib/server/chat/lifecycle';
import { deleteConversation } from '../lib/server/db/queries/conversations';
import { forgetJudgement } from '../lib/server/chat/recent-danger';
import { closeDatabase, db } from '../lib/server/db/client';
import { getOrCreateLocalUser } from '../lib/server/db/queries/users';
import { createMemory, getMemory } from '../lib/server/db/queries/memories';
import { getMessagePage } from '../lib/server/db/queries/messages';
import { conversations, messages } from '../lib/server/db/schema';

async function send(body: Record<string, unknown>) {
	const response = await chat(apiEvent('POST', '/api/chat', { stream: false, ...body }));
	return { status: response.status, body: await response.json() };
}

async function thread(conversationId: string) {
	return db
		.select()
		.from(messages)
		.where(eq(messages.conversationId, conversationId))
		.orderBy(asc(messages.createdAt), asc(messages.id));
}

const texts = (rows: Awaited<ReturnType<typeof thread>>) =>
	rows.map(({ role, content }) => `${role}: ${content}`);

/** Everything below uses the times the database assigns, which are finer than a JavaScript date. */
describe.skipIf(!databaseAvailable)('editing, rerolling and deleting real messages', () => {
	afterAll(() => closeDatabase());

	it('keeps an edited message and answers its new text', async () => {
		const { body } = await send({ message: 'First thought' });
		const [greeting, original] = await thread(body.conversationId);
		await send({ conversationId: body.conversationId, message: 'A later thought' });
		await db
			.update(conversations)
			.set({ summary: 'Quotes the later thought' })
			.where(eq(conversations.id, body.conversationId));

		const edited = await send({
			conversationId: body.conversationId,
			message: 'Second thought',
			editId: original.id
		});
		expect(edited.status).toBe(200);

		const rows = await thread(body.conversationId);
		expect(rows.map(({ id }) => id).slice(0, 2)).toEqual([greeting.id, original.id]);
		expect(texts(rows).slice(1)).toEqual([
			'user: Second thought',
			expect.stringContaining('assistant: I hear you. You wrote: "Second thought"')
		]);
		const [conversation] = await db
			.select({ summary: conversations.summary })
			.from(conversations)
			.where(eq(conversations.id, body.conversationId));
		expect(conversation.summary ?? '').not.toContain('later thought');
	});

	it('remembers a danger that only the AI service noticed, and keeps it out of the database', async () => {
		const guidance = () =>
			String(
				generateChat.mock.calls.filter(([task]) => task === 'daily_chat').at(-1)![1].messages[0]
					.content
			);
		const generateChat = vi.spyOn(aiRouter, 'generateChat');
		const worried = '[[fake:danger=self]] I gave my guitar away today.';
		const first = await send({ message: worried });
		expect(first.body.safety).toMatchObject({ category: 'self' });

		const again = await send({
			conversationId: first.body.conversationId,
			message: worried,
			reroll: true
		});
		expect(again.body.safety).toMatchObject({ category: 'self' });
		expect(guidance()).toContain('The user may be at risk of harm to themselves');

		await send({ conversationId: first.body.conversationId, message: 'Anyway. Good night.' });
		expect(guidance()).toContain('A little earlier in this conversation');

		// After a restart nobody remembers, so the service is asked again.
		const other = await send({ message: worried });
		const [, message] = await thread(other.body.conversationId);
		forgetJudgement(message.id);
		const later = await send({
			conversationId: other.body.conversationId,
			message: worried,
			reroll: true
		});
		expect(later.body.safety).toMatchObject({ category: 'self' });
		expect(JSON.stringify(await db.select().from(messages))).not.toContain('"danger"');
		generateChat.mockRestore();
	});

	it('can be deleted while a reply is being stored, without the two waiting for each other', async () => {
		const { id: userId } = await getOrCreateLocalUser();
		for (let round = 0; round < 15; round++) {
			const { body } = await send({ message: `Thought ${round}` });
			const answered = (await thread(body.conversationId)).at(-2)!;
			const [stored, deleted] = await Promise.allSettled([
				persistCompletedAssistantTurn({
					conversationId: body.conversationId,
					content: 'A late reply',
					provider: 'groq',
					model: 'a-model',
					emotionLabel: 'neutral',
					moodScore: 0,
					answeredMessageId: answered.id
				}),
				deleteConversation(userId, body.conversationId)
			]);
			expect(deleted).toEqual({ status: 'fulfilled', value: true });
			if (stored.status === 'rejected') {
				expect(stored.reason).toMatchObject({ code: 'CONVERSATION_CHANGED' });
			}
		}
	});

	it('rerolls only the reply to the last message', async () => {
		const { body } = await send({ message: 'First thought' });
		await send({ conversationId: body.conversationId, message: 'Second thought' });
		const before = await thread(body.conversationId);

		const rerolled = await send({
			conversationId: body.conversationId,
			message: 'Second thought',
			reroll: true
		});
		expect(rerolled.status).toBe(200);

		const after = await thread(body.conversationId);
		expect(texts(after)).toEqual(texts(before));
		expect(after.slice(0, -1)).toEqual(before.slice(0, -1));
		expect(after.at(-1)?.id).not.toBe(before.at(-1)?.id);
	});

	it('keeps earlier replies when a message that never got one is retried', async () => {
		const { body } = await send({ message: 'First thought' });
		const failed = await send({
			conversationId: body.conversationId,
			message: '[[fake:error=timeout]] Second thought'
		});
		expect(failed.status).toBe(504);
		const before = await thread(body.conversationId);
		await db
			.update(messages)
			.set({ content: 'Second thought' })
			.where(eq(messages.id, before.at(-1)!.id));

		await send({ conversationId: body.conversationId, message: 'Second thought', reroll: true });

		const after = await thread(body.conversationId);
		expect(after.map(({ role }) => role)).toEqual([
			'assistant',
			'user',
			'assistant',
			'user',
			'assistant'
		]);
		expect(after[2].id).toBe(before[2].id);
	});

	it('answers 404 for an edit of someone else’s or a missing message', async () => {
		const { body } = await send({ message: 'Mine' });
		const [greeting] = await thread(body.conversationId);
		for (const editId of [greeting.id, '00000000-0000-4000-8000-00000000dead']) {
			const response = await send({ conversationId: body.conversationId, message: 'x', editId });
			expect(response).toMatchObject({
				status: 404,
				body: { error: { code: 'NOT_FOUND', message: 'Message to edit not found' } }
			});
		}
	});

	it('keeps memories the user saved when their conversation or reply goes away', async () => {
		const user = await getOrCreateLocalUser();
		const { body } = await send({ message: 'I like quiet mornings' });
		const rows = await thread(body.conversationId);
		const remember = (sourceMessageId: string, content: string) =>
			createMemory({
				userId: user.id,
				type: 'preference',
				title: 'Mornings',
				content,
				importance: 5,
				confidence: 1,
				sourceConversationId: body.conversationId,
				sourceMessageId
			});
		const fromReply = await remember(rows[2].id, 'Quiet mornings, from a reply.');
		const fromMessage = await remember(rows[1].id, 'Quiet mornings, from a message.');

		await send({ conversationId: body.conversationId, message: 'again', reroll: true });
		expect(await getMemory(user.id, fromReply.id)).not.toBeNull();

		const deleted = await removeConversation(
			apiEvent('DELETE', `/api/conversations/${body.conversationId}`, undefined, {
				params: { id: body.conversationId }
			})
		);
		expect(deleted.status).toBe(204);
		expect(await thread(body.conversationId)).toEqual([]);
		for (const memory of [fromReply, fromMessage]) {
			expect(await getMemory(user.id, memory.id)).toMatchObject({
				content: memory.content,
				sourceConversationId: null,
				sourceMessageId: null
			});
		}
	});

	it('branches with the original order and pages through equal timestamps without gaps', async () => {
		const { body } = await send({ message: 'One' });
		const createdAt = new Date('2026-01-01T00:00:00.000Z');
		const [branchPoint] = (await thread(body.conversationId)).slice(-1);
		await db.insert(messages).values(
			Array.from({ length: 30 }, (_, index) => ({
				conversationId: body.conversationId,
				role: 'user',
				content: `Old ${index}`,
				createdAt
			}))
		);

		const response = await createConversation(
			apiEvent('POST', '/api/conversations', {
				sourceConversationId: body.conversationId,
				sourceMessageId: branchPoint.id
			})
		);
		const branch = await response.json();
		expect(texts(await thread(branch.conversation.id)).slice(-3)).toEqual(
			texts(await thread(body.conversationId)).slice(-3)
		);

		const seen: string[] = [];
		let cursor: string | undefined;
		for (let page = 0; page < 10; page++) {
			const { messages: rows, hasMore } = await getMessagePage(
				branch.conversation.userId,
				branch.conversation.id,
				{
					beforeId: cursor,
					limit: 10
				}
			);
			seen.unshift(...rows.map(({ id }) => id));
			if (!hasMore) break;
			cursor = rows[0].id;
		}
		expect(seen).toEqual((await thread(branch.conversation.id)).map(({ id }) => id));
	});
});
