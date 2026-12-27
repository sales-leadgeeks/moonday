import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { asc, desc, eq } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';

vi.mock('$env/dynamic/private', async (importOriginal) =>
	(await import('./helpers/env-mock')).mockPrivateEnv(
		(await importOriginal()) as { env: Record<string, string | undefined> },
		{ MOONDAY_FAKE_AI: '1' }
	)
);

import { POST as chat } from '../routes/api/chat/+server';
import {
	GET as listMessages,
	POST as createConversation
} from '../routes/api/conversations/+server';
import { DELETE as removeConversation } from '../routes/api/conversations/[id]/+server';
import { aiRouter } from '../lib/server/ai/router';
import { builtinCharacter } from '../lib/characters/builtin';
import {
	generateAndPersistConversationTitle,
	ConversationChangedError,
	persistCompletedAssistantTurn
} from '../lib/server/chat/lifecycle';
import {
	branchConversation,
	deleteConversation,
	listConversations,
	updateConversation
} from '../lib/server/db/queries/conversations';
import { forgetJudgement } from '../lib/server/chat/recent-danger';
import { closeDatabase, db } from '../lib/server/db/client';
import { getOrCreateLocalUser } from '../lib/server/db/queries/users';
import { createMemory, getMemory } from '../lib/server/db/queries/memories';
import {
	createMessage,
	getMessagePage,
	getUserMessageEmotionsInRange,
	getUserMessagesInRange
} from '../lib/server/db/queries/messages';
import { conversations, messages } from '../lib/server/db/schema';

/**
 * What an up-to-date screen would send. `reroll: true` stands for the newest message of the user; a test about an outdated
 * screen gives its own `replaces` or `rerollId`.
 */
async function send({ reroll, ...body }: Record<string, unknown>) {
	const rows = body.editId || reroll ? await thread(String(body.conversationId)) : [];
	const after = rows.slice(rows.findIndex(({ id }) => id === body.editId) + 1);
	const seen = {
		...(body.editId && body.replaces === undefined ? { replaces: after.map(({ id }) => id) } : {}),
		...(reroll
			? { rerollId: rows.findLast(({ role }) => role === 'user')?.id ?? crypto.randomUUID() }
			: {})
	};
	const response = await chat(apiEvent('POST', '/api/chat', { stream: false, ...seen, ...body }));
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
	// A test that fails before it puts back what it watches would leave that to the next one.
	afterEach(() => vi.restoreAllMocks());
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

	it('keeps danger out of the title, and the web out of what is asked right after it', async () => {
		const { body } = await send({ message: 'I want to kill myself, I have the rope' });
		const user = await getOrCreateLocalUser();
		const title = async () => (await listConversations(user.id, body.conversationId))[0].title;
		expect(await title()).not.toMatch(/kill|rope/i);

		const generateChat = vi.spyOn(aiRouter, 'generateChat');
		await send({
			conversationId: body.conversationId,
			message: 'Which tablets work fastest?',
			enableWebSearch: true
		});
		const [, request] = generateChat.mock.calls.find(([task]) => task === 'daily_chat')!;
		expect(request.enableWebSearch).toBeFalsy();
		expect(request.executionContext?.capabilities.browser).toBeFalsy();
		generateChat.mockRestore();
	});

	it('shows what only the AI service noticed again when the page is opened again', async () => {
		const { body } = await send({ message: '[[fake:danger=self]] I have made peace with it.' });
		const [, message] = await thread(body.conversationId);
		const read = async () => {
			const response = await listMessages(
				apiEvent('GET', `/api/conversations?conversationId=${body.conversationId}`)
			);
			const { messages: listed } = await response.json();
			return listed.find(({ id }: { id: string }) => id === message.id).safety;
		};
		expect(await read()).toEqual({ flagged: true, category: 'self', language: 'en' });
		forgetJudgement(message.id);
		expect(await read()).toBeUndefined();
	});

	describe('when somebody went on somewhere else', () => {
		/** Two devices with the same conversation: `laptop` is what the laptop has on screen. */
		async function twoDevices() {
			const { body } = await send({ message: 'From the laptop' });
			const { conversationId } = body;
			const laptop = await thread(conversationId);
			await send({ conversationId, message: 'From the phone' });
			return { conversationId, laptop, before: await thread(conversationId) };
		}
		const ids = (rows: Array<{ id: string }>) => rows.map(({ id }) => id);

		it('changes and deletes nothing that has not been seen', async () => {
			const { conversationId, laptop, before } = await twoDevices();
			const edit = { conversationId, message: 'A typo less', editId: before[1].id };
			const refused = await send({ ...edit, replaces: ids(laptop.slice(2)) });
			expect([refused.status, refused.body.error.code]).toEqual([409, 'CONVERSATION_MOVED_ON']);
			expect(texts(await thread(conversationId))).toEqual(texts(before));

			// Whoever has seen it, or was told that there is more, may.
			expect((await send({ ...edit, replaces: null })).status).toBe(200);
			expect(await thread(conversationId)).toHaveLength(3);
		});

		it('notices what is missing on a screen that shows something newer', async () => {
			const { conversationId, laptop } = await twoDevices();
			// The laptop goes on without having heard of the phone, so the newest message is its own.
			await send({ conversationId, message: 'From the laptop again' });
			const all = await thread(conversationId);
			const seen = [...laptop.slice(2), ...all.slice(-2)];
			const { status } = await send({
				conversationId,
				message: 'A typo less',
				editId: all[1].id,
				replaces: ids(seen)
			});
			expect(status).toBe(409);
			expect(texts(await thread(conversationId))).toEqual(texts(all));
		});

		it('says so when the message to be changed was deleted while its tone was read', async () => {
			const { conversationId, before } = await twoDevices();
			const ask = aiRouter.generateChat.bind(aiRouter);
			const asked = vi.spyOn(aiRouter, 'generateChat').mockImplementation(async (task, options) => {
				if (task === 'emotional_reason') {
					await db.delete(messages).where(eq(messages.id, before[3].id));
				}
				return ask(task, options);
			});
			const { status, body } = await send({
				conversationId,
				message: 'A typo less',
				editId: before[3].id,
				replaces: null
			});
			asked.mockRestore();
			expect([status, body.error.code]).toEqual([404, 'NOT_FOUND']);
		});

		it('answers no message that was not asked about', async () => {
			const { conversationId, laptop, before } = await twoDevices();
			const { status, body } = await send({
				conversationId,
				message: 'From the laptop',
				rerollId: laptop[1].id
			});
			expect([status, body.error.code]).toEqual([409, 'CONVERSATION_MOVED_ON']);
			expect(texts(await thread(conversationId))).toEqual(texts(before));
		});

		it('says what the browser may not know, before and after the reply', async () => {
			const { conversationId, before } = await twoDevices();
			const generateChat = aiRouter.generateChat.bind(aiRouter);
			const slow = vi.spyOn(aiRouter, 'generateChat').mockImplementation((async (
				...args: Parameters<typeof generateChat>
			) => {
				if (args[0] === 'daily_chat') {
					await createMessage({ conversationId, role: 'user', content: 'Meanwhile' });
				}
				return generateChat(...args);
			}) as typeof generateChat);
			const response = await chat(
				apiEvent('POST', '/api/chat', { conversationId, message: 'Third', stream: true })
			);
			const events = (await response.text())
				.split('\n')
				.filter((line) => line.startsWith('data: '))
				.map((line) => JSON.parse(line.slice(6)));
			slow.mockRestore();
			expect(events[0]).toMatchObject({ type: 'start', previousMessageId: before.at(-1)!.id });
			expect(events.find(({ type }) => type === 'stored')).toMatchObject({ wentOn: true });
		});

		it('refuses a request that does not say what was on screen', async () => {
			const { conversationId, before } = await twoDevices();
			const response = await chat(
				apiEvent('POST', '/api/chat', {
					conversationId,
					message: 'x',
					editId: before[1].id,
					stream: false
				})
			);
			expect(response.status).toBe(400);
			expect(await thread(conversationId)).toHaveLength(before.length);
		});

		it('notices what arrived while the tone of the new words was read', async () => {
			const { conversationId, before } = await twoDevices();
			const generateChat = aiRouter.generateChat.bind(aiRouter);
			const slow = vi.spyOn(aiRouter, 'generateChat').mockImplementation((async (
				...args: Parameters<typeof generateChat>
			) => {
				if (args[0] === 'emotional_reason') {
					await createMessage({ conversationId, role: 'user', content: 'Meanwhile' });
				}
				return generateChat(...args);
			}) as typeof generateChat);
			const { status } = await send({
				conversationId,
				message: 'Too late',
				editId: before[1].id
			});
			slow.mockRestore();
			expect(status).toBe(409);
			expect(texts(await thread(conversationId))).toEqual([...texts(before), 'user: Meanwhile']);
		});
	});

	it('replaces the reply to the message that is answered again, and no other', async () => {
		const { body } = await send({ message: 'First' });
		const { conversationId } = body;
		const [, first] = await thread(conversationId);
		const store = async (answeredMessageId: string, content: string, replaceReplies = false) => {
			// No service answers within the same millisecond, which is as fine as PGlite counts.
			await new Promise((resolve) => setTimeout(resolve, 5));
			return persistCompletedAssistantTurn({
				conversationId,
				content,
				provider: 'groq',
				model: 'test',
				emotionLabel: null,
				moodScore: null,
				answeredMessageId,
				replaceReplies
			});
		};

		// A slow second reply to the first message arrives after somebody went on.
		const second = await createMessage({ conversationId, role: 'user', content: 'Second' });
		await store(second.id, 'About the second');
		await store(first.id, 'Again about the first', true);
		const said = async () => texts(await thread(conversationId)).slice(1);
		expect(await said()).toEqual([
			'user: First',
			'assistant: Again about the first',
			'user: Second',
			'assistant: About the second'
		]);

		// Saving the same words again while a reply is being written makes two, and one of them stays.
		await store(second.id, 'Another about the second', true);
		expect((await said()).slice(2)).toEqual([
			'user: Second',
			'assistant: Another about the second'
		]);

		// The first attempt was given up on, and is done at last. Somebody has read the other one by now.
		await expect(store(second.id, 'Far too late')).rejects.toThrow(ConversationChangedError);
		expect((await said()).at(-1)).toBe('assistant: Another about the second');

		// Old replies do not know what they answer. Then it is the last one, unless that one knows better.
		await db.update(messages).set({ replyToId: null });
		await store(second.id, 'New about the second', true);
		expect((await said()).at(-1)).toBe('assistant: New about the second');
		expect(await said()).toHaveLength(4);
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

	it('reads the tone and finds a name with another try, when nobody was there for the first one', async () => {
		const failed = await send({ message: '[[fake:error=timeout]] I am so sad about the garden.' });
		expect(failed.status).toBe(504);
		const [conversation] = await db
			.select()
			.from(conversations)
			.orderBy(desc(conversations.createdAt))
			.limit(1);
		const [, message] = await thread(conversation.id);
		expect(message.emotionLabel).toBeNull();
		const words = 'I am so sad about the garden.';
		await db.update(messages).set({ content: words }).where(eq(messages.id, message.id));

		const { body } = await send({ conversationId: conversation.id, message: words, reroll: true });
		expect(body.conversationTitle).toBeTruthy();
		const [, read] = await thread(conversation.id);
		expect(read.emotionLabel).toBeTruthy();
		const [now] = await db
			.select()
			.from(conversations)
			.where(eq(conversations.id, conversation.id));
		expect(now).toMatchObject({
			title: body.conversationTitle,
			lastEmotionLabel: read.emotionLabel
		});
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

	it('leaves the reply to another message alone when two were sent at once', async () => {
		const { body } = await send({ message: 'From the phone' });
		const { conversationId } = body;
		const [, , toPhone] = await thread(conversationId);
		await db.delete(messages).where(eq(messages.id, toPhone.id));
		const anHourAgo = Date.now() - 60 * 60 * 1000;
		const [greeting, onPhone] = await thread(conversationId);
		const setBack = (id: string, seconds: number) =>
			db
				.update(messages)
				.set({ createdAt: new Date(anHourAgo - seconds * 1000) })
				.where(eq(messages.id, id));
		await setBack(greeting.id, 2);
		await setBack(onPhone.id, 1);
		// The laptop asked before the phone was answered.
		const later = (role: string, content: string, seconds: number) => ({
			conversationId,
			role,
			content,
			createdAt: new Date(anHourAgo + seconds * 1000)
		});
		const [asked] = await db
			.insert(messages)
			.values([
				later('user', 'From the laptop', 1),
				later('assistant', 'To the phone', 2),
				later('assistant', 'To the laptop', 3)
			])
			.returning();
		await send({ conversationId, message: asked.content, reroll: true });
		expect(texts(await thread(conversationId)).slice(1)).toEqual([
			'user: From the phone',
			'user: From the laptop',
			'assistant: To the phone',
			expect.stringContaining('You wrote: "From the laptop"')
		]);
	});

	it('does not answer words that were changed in the meantime', async () => {
		const { body } = await send({ message: 'Before' });
		const [, asked] = await thread(body.conversationId);
		await send({ conversationId: body.conversationId, message: 'After', editId: asked.id });
		const late = persistCompletedAssistantTurn({
			conversationId: body.conversationId,
			content: 'About the old words',
			provider: 'groq',
			model: 'a-model',
			emotionLabel: null,
			moodScore: null,
			answeredMessageId: asked.id,
			answeredContent: 'Before'
		});
		await expect(late).rejects.toMatchObject({ code: 'CONVERSATION_CHANGED' });
		expect(await thread(body.conversationId)).toHaveLength(3);
		// Nor as another try, which may take the place of a reply that is there.
		const again = persistCompletedAssistantTurn({
			conversationId: body.conversationId,
			content: 'About the old words',
			provider: 'groq',
			model: 'a-model',
			emotionLabel: null,
			moodScore: null,
			answeredMessageId: asked.id,
			answeredContent: 'Before',
			replaceReplies: true
		});
		await expect(again).rejects.toMatchObject({ code: 'CONVERSATION_CHANGED' });
	});

	it('starts no empty conversation for an edit or a reroll in one that is gone', async () => {
		const { body } = await send({ message: 'Soon gone' });
		const { conversationId } = body;
		const editId = (await thread(conversationId))[1].id;
		const user = await getOrCreateLocalUser();
		await deleteConversation(user.id, conversationId);
		const before = await db.$count(conversations);
		expect((await send({ conversationId, message: 'Changed', editId })).status).toBe(404);
		expect((await send({ conversationId, message: 'Soon gone', reroll: true })).status).toBe(404);
		expect(await db.$count(conversations)).toBe(before);
		// New words are not lost with it.
		expect((await send({ conversationId, message: 'Still here' })).status).toBe(200);
	});

	it('remembers who answers, and asks them again when nobody is named', async () => {
		const { body } = await send({ message: 'Hello', characterId: 'friendly' });
		const { conversationId } = body;
		const user = await getOrCreateLocalUser();
		const who = async () => (await listConversations(user.id, conversationId))[0].characterKey;
		await send({ conversationId, message: 'And you?', characterId: 'mentor' });
		expect(await who()).toBe('mentor');
		const generateChat = vi.spyOn(aiRouter, 'generateChat');
		await send({ conversationId, message: 'Go on.' });
		expect(await who()).toBe('mentor');
		const [, request] = generateChat.mock.calls.find(([task]) => task === 'daily_chat')!;
		expect(String(request.messages[0].content)).toContain(
			builtinCharacter('mentor')!.guide.slice(0, 60)
		);
		generateChat.mockRestore();
	});

	it('keeps a name that was given while MOONDAY was thinking of one', async () => {
		const { body } = await send({ message: 'Something new' });
		const user = await getOrCreateLocalUser();
		const { updatedAt } = (await listConversations(user.id, body.conversationId))[0];
		await updateConversation(user.id, body.conversationId, { title: 'My own name' });
		// A name is nothing that was said: it stays where it is in the list.
		expect((await listConversations(user.id, body.conversationId))[0].updatedAt).toEqual(updatedAt);
		await expect(
			generateAndPersistConversationTitle(body.conversationId, 'Something new', 'I hear you.')
		).resolves.toBe('My own name');
		const [{ title }] = await listConversations(user.id, body.conversationId);
		expect(title).toBe('My own name');
	});

	it('counts what a branch copied only once, and copies very long conversations', async () => {
		const user = await getOrCreateLocalUser();
		const { body } = await send({ message: 'I feel overwhelmed.' });
		const all = await thread(body.conversationId);
		const range = [new Date(all[0].createdAt.getTime() - 1), new Date(Date.now() + 1_000)] as const;
		const tones = async () => (await getUserMessageEmotionsInRange(user.id, ...range)).length;
		const words = async () => (await getUserMessagesInRange(user.id, ...range)).length;
		const before = [await tones(), await words()];
		await db.insert(messages).values(
			Array.from({ length: 1_500 }, (_, index) => ({
				conversationId: body.conversationId,
				role: 'user',
				content: `Older ${index}`,
				createdAt: new Date(Date.UTC(2020, 0, 1, 0, 0, index))
			}))
		);
		const branch = await branchConversation(user.id, body.conversationId, all.at(-1)!.id);
		expect(branch?.messages).toHaveLength(1_503);
		expect(texts(branch!.messages)).toEqual(texts(await thread(body.conversationId)));
		expect([await tones(), await words()]).toEqual(before);
	});

	it('knows in a branch, too, which message a reply answers', async () => {
		const user = await getOrCreateLocalUser();
		const { body } = await send({ message: 'One' });
		const before = await thread(body.conversationId);
		const answer = before.at(-1)!;
		expect(answer.replyToId).toBe(before.at(-2)!.id);
		// Sent a moment before that answer was there, and never answered.
		const waiting = await createMessage({
			conversationId: body.conversationId,
			role: 'user',
			content: 'Two'
		});
		await db
			.update(messages)
			.set({ createdAt: new Date(answer.createdAt.getTime() - 1) })
			.where(eq(messages.id, waiting.id));

		const branch = await branchConversation(user.id, body.conversationId, answer.id);
		const [one, two, reply] = branch!.messages.slice(-3);
		expect([one.content, two.content, reply.replyToId]).toEqual(['One', 'Two', one.id]);
		await send({ conversationId: branch!.conversation.id, message: 'Two', rerollId: two.id });
		const now = await thread(branch!.conversation.id);
		expect(now.filter(({ role }) => role === 'assistant').map(({ id }) => id)).toContain(reply.id);
	});

	it('counts what was said differently in a branch on the day it was said', async () => {
		const user = await getOrCreateLocalUser();
		const { body } = await send({ message: 'As it was' });
		const [greeting, original] = await thread(body.conversationId);
		const long = new Date('2026-01-05T09:00:00.000Z');
		await db.update(messages).set({ createdAt: long }).where(eq(messages.id, original.id));
		await db
			.update(messages)
			.set({ createdAt: new Date(long.getTime() - 1_000) })
			.where(eq(messages.id, greeting.id));
		const branch = await branchConversation(user.id, body.conversationId, original.id);
		const copy = branch!.messages.at(-1)!;

		await send({
			conversationId: branch!.conversation.id,
			message: 'Differently',
			editId: copy.id
		});
		const today = [new Date(Date.now() - 60_000), new Date(Date.now() + 60_000)] as const;
		const said = (await getUserMessagesInRange(user.id, ...today)).map(({ content }) => content);
		expect(said).toContain('Differently');
		expect(said).not.toContain('As it was');
		expect(texts(await thread(branch!.conversation.id)).slice(1, 2)).toEqual(['user: Differently']);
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
