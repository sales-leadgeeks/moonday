import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { apiEvent } from './helpers/api-event';
import { databaseAvailable } from './helpers/database';
import type { RequestEvent } from '@sveltejs/kit';
import { DELETE, PATCH } from '../routes/api/conversations/[id]/+server';
import {
	GET as listConversations,
	POST as createConversation
} from '../routes/api/conversations/+server';
import { closeDatabase, db } from '../lib/server/db/client';
import { getOrCreateLocalUser } from '../lib/server/db/queries/users';
import { conversations, messages } from '../lib/server/db/schema';
import { eq, inArray } from 'drizzle-orm';

function createMockConversationEvent(
	request: Request,
	conversationId: string
): RequestEvent<{ id: string }, '/api/conversations/[id]'> {
	return {
		request,
		params: { id: conversationId },
		route: { id: '/api/conversations/[id]' },
		url: new URL(request.url),
		platform: undefined,
		locals: {},
		cookies: {
			get: () => undefined,
			set: () => {},
			delete: () => {}
		},
		fetch: () => Promise.resolve(new Response()),
		getClientAddress: () => '127.0.0.1',
		routePattern: '/api/conversations/[id]'
	} as unknown as RequestEvent<{ id: string }, '/api/conversations/[id]'>;
}

describe.skipIf(!databaseAvailable)('conversation lifecycle routes', () => {
	let userId: string;
	let conversationId: string;

	beforeAll(async () => {
		// The one the routes work for.
		const user = await getOrCreateLocalUser();
		userId = user.id;

		const [conversation] = await db
			.insert(conversations)
			.values({ userId, title: 'Reflections with Friendly MOONDAY' })
			.returning();
		conversationId = conversation.id;

		await db.insert(messages).values([
			{ conversationId, role: 'assistant', content: 'Welcome.' },
			{ conversationId, role: 'user', content: 'I want to plan my afternoon.' },
			{ conversationId, role: 'assistant', content: 'Let us choose one small next step.' },
			{ conversationId, role: 'user', content: 'I will begin with the project outline.' }
		]);
	});

	afterAll(async () => {
		if (conversationId) await db.delete(conversations).where(eq(conversations.id, conversationId));
		await closeDatabase();
	});

	it('renames an owned conversation', async () => {
		const response = await PATCH(
			createMockConversationEvent(
				new Request(`http://localhost/api/conversations/${conversationId}`, {
					method: 'PATCH',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ title: 'Afternoon planning' })
				}),
				conversationId
			)
		);

		expect(response.status).toBe(200);
		expect((await response.json()).conversation.title).toBe('Afternoon planning');
	});

	it('deletes an owned conversation from the server', async () => {
		const response = await DELETE(
			createMockConversationEvent(
				new Request(`http://localhost/api/conversations/${conversationId}`, {
					method: 'DELETE'
				}),
				conversationId
			)
		);
		expect(response.status).toBe(204);

		const [deleted] = await db
			.select()
			.from(conversations)
			.where(eq(conversations.id, conversationId));
		expect(deleted).toBeUndefined();
		conversationId = '';
	});

	it('lists every conversation with the beginning of its last message, and only the open one in full', async () => {
		const rows = await db
			.insert(conversations)
			.values(['Quiet', 'Long', 'Empty'].map((title) => ({ userId, title })))
			.returning();
		const [quiet, long, empty] = rows.map(({ id }) => id);
		try {
			await db.insert(messages).values(
				[
					[quiet, 'user', 'The first thing.'],
					[quiet, 'assistant', 'And\n\n  the last one.'],
					[long, 'user', `${'x'.repeat(159)}🌙🌙🌙`]
				].map(([conversationId, role, content], index) => ({
					conversationId,
					role,
					content,
					createdAt: new Date(Date.UTC(2026, 5, 1, 8, index))
				}))
			);
			const response = await listConversations(apiEvent('GET', `/api/conversations?open=${quiet}`));
			const body = await response.json();
			const previews = Object.fromEntries(
				body.conversations.map(({ id, preview }: { id: string; preview: string }) => [id, preview])
			);
			expect(previews[quiet]).toBe('And the last one.');
			expect(previews[long]).toBe(`${'x'.repeat(159)}🌙`);
			expect(previews[empty]).toBeNull();
			expect(Object.keys(body.messages)).toEqual([quiet]);
			expect(body.messages[quiet]).toHaveLength(2);

			// The list stands open next to whoever is in the room.
			await db.insert(messages).values({
				conversationId: empty,
				role: 'user',
				content: 'I want to kill myself'
			});
			const later = await (await listConversations(apiEvent('GET', '/api/conversations'))).json();
			const shown = later.conversations.find(({ id }: { id: string }) => id === empty);
			expect(shown).toMatchObject({ title: 'Empty', preview: null });
			// Nor does it when the reply says the same once more.
			await db.insert(messages).values({
				conversationId: empty,
				role: 'assistant',
				content: 'You said that you do not know how to go on. I am here.',
				createdAt: new Date(Date.now() + 1_000)
			});
			const answered = await listConversations(apiEvent('GET', '/api/conversations'));
			expect(
				(await answered.json()).conversations.find(({ id }: { id: string }) => id === empty)
			).toMatchObject({ preview: null, isPreviewHidden: true });

			// One that is gone, or somebody else's: the newest one is open instead.
			const other = await listConversations(
				apiEvent('GET', `/api/conversations?open=${crypto.randomUUID()}`)
			);
			const { conversations: all, messages: open } = await other.json();
			expect(Object.keys(open)).toEqual([all[0].id]);
		} finally {
			await db.delete(conversations).where(inArray(conversations.id, [quiet, long, empty]));
		}
	});

	it('copies each message emotion, including its confidence, into a branch', async () => {
		const [source] = await db
			.insert(conversations)
			.values({ userId, title: 'Branch source' })
			.returning();
		const createdIds = [source.id];
		try {
			const base = Date.now();
			const [userMessage] = await db
				.insert(messages)
				.values([
					{
						conversationId: source.id,
						role: 'user',
						content: 'Everything is landing at once.',
						emotionLabel: 'overwhelmed',
						moodScore: -3,
						emotionConfidence: 0.8,
						createdAt: new Date(base)
					},
					{
						conversationId: source.id,
						role: 'assistant',
						content: 'Let us make it smaller.',
						createdAt: new Date(base + 1000)
					}
				])
				.returning();

			const response = await createConversation({
				request: new Request('http://localhost/api/conversations', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ sourceConversationId: source.id, sourceMessageId: userMessage.id })
				})
			} as unknown as Parameters<typeof createConversation>[0]);
			expect(response.status).toBe(201);
			const body = await response.json();
			createdIds.push(body.conversation.id);

			const copied = await db
				.select()
				.from(messages)
				.where(eq(messages.conversationId, body.conversation.id));
			expect(copied).toHaveLength(1);
			expect(copied[0]).toMatchObject({
				role: 'user',
				emotionLabel: 'overwhelmed',
				moodScore: -3,
				emotionConfidence: 0.8
			});
		} finally {
			await db.delete(conversations).where(inArray(conversations.id, createdIds));
		}
	});
});
