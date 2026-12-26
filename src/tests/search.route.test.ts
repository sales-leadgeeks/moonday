import { getMessagesByConversationId } from '../lib/server/db/queries/messages';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { apiEvent } from './helpers/api-event';
import { databaseAvailable } from './helpers/database';
import { closeDatabase, db } from '../lib/server/db/client';
import { createUser, getOrCreateLocalUser } from '../lib/server/db/queries/users';
import {
	conversations,
	journalEntries,
	memories,
	messages,
	users,
	moodLogs
} from '../lib/server/db/schema';
import type { SearchPlace, SearchResults } from '../lib/types/search';
import { GET as conversation } from '../routes/api/conversations/+server';
import { POST } from '../routes/api/search/+server';

async function search(query: string, after?: SearchPlace) {
	const response = await POST(apiEvent('POST', '/api/search', { query, after }));
	expect(response.status).toBe(200);
	return (await response.json()) as SearchResults;
}
const kinds = ({ hits }: SearchResults) => hits.map(({ kind }) => kind);

describe.skipIf(!databaseAvailable)('/api/search', () => {
	let owner: string;
	let conversationId: string;
	let ids: string[];

	beforeAll(async () => {
		await db.delete(users);
		const { id: userId } = await getOrCreateLocalUser();
		owner = userId;
		const stranger = await createUser({ displayName: 'Somebody else' });
		for (const [owner, word] of [
			[userId, 'lantern'],
			[stranger.id, 'lantern of a stranger']
		] as const) {
			const [own] = await db
				.insert(conversations)
				.values({ userId: owner, title: `About the ${word}` })
				.returning();
			await db.insert(memories).values({
				userId: owner,
				type: 'preference',
				title: 'Evenings',
				content: `Likes the ${word} in the garden.`,
				importance: 5,
				confidence: 1
			});
			await db.insert(journalEntries).values({
				userId: owner,
				kind: 'free',
				day: '2026-10-04',
				title: `The ${word}`,
				content: 'It was quiet.'
			});
			await db.insert(moodLogs).values([
				{ userId: owner, moodLabel: 'calm', moodScore: 2, note: `Sat by the ${word}.` },
				{ userId: owner, moodLabel: 'calm', moodScore: 2 }
			]);
			await db
				.insert(messages)
				.values({ conversationId: own.id, role: 'user', content: `I lit the ${word} again.` });
			if (owner === userId) conversationId = own.id;
		}
		const thread = await db
			.insert(messages)
			.values(
				Array.from({ length: 1_200 }, (_, index) => ({
					conversationId,
					role: index % 2 ? 'assistant' : 'user',
					content: index % 50 === 0 ? `Pebble number ${index}` : `Nothing in ${index}`,
					// Many in the same moment, which only the ID tells apart.
					createdAt: new Date(Date.UTC(2026, 5, 1, 8, Math.floor(index / 100)))
				}))
			)
			.returning({ id: messages.id });
		ids = thread.map(({ id }) => id);
	});
	afterAll(() => closeDatabase());

	it('finds the words in every kind of text, and only in one’s own', async () => {
		const results = await search('LANTERN');
		expect(kinds(results).sort()).toEqual([
			'checkIn',
			'conversation',
			'entry',
			'memory',
			'message'
		]);
		expect(JSON.stringify(results)).not.toContain('stranger');
		const memory = results.hits.find(({ kind }) => kind === 'memory')!;
		expect(memory).toMatchObject({
			title: 'Evenings',
			excerpt: 'Likes the lantern in the garden.'
		});
		expect(memory.excerpt.slice(...memory.marks[0])).toBe('lantern');
		// The words are in the title only; the rest of the entry says what it is about.
		expect(results.hits.find(({ kind }) => kind === 'entry')).toMatchObject({
			title: 'The lantern',
			excerpt: 'It was quiet.',
			at: '2026-10-04'
		});
	});

	it('goes back piece by piece and neither skips nor repeats a message', async () => {
		const found: string[] = [];
		let after: SearchPlace | undefined;
		for (let page = 0; page < 5; page++) {
			const results = await search('pebble', after);
			expect(results.hits.every(({ kind }) => kind === 'message')).toBe(true);
			found.push(...results.hits.map(({ excerpt }) => excerpt));
			if (!results.next) break;
			after = results.next;
		}
		expect(found).toHaveLength(24);
		expect(new Set(found).size).toBe(24);
	});

	it('says when there is more of any kind, and goes on with it', async () => {
		const days = Array.from(
			{ length: 19 },
			(_, index) => `2026-08-${String(index + 1).padStart(2, '0')}`
		);
		await db
			.insert(journalEntries)
			.values(
				days.map((day) => ({ userId: owner, kind: 'free' as const, day, content: 'Heron.' }))
			);
		await db.insert(conversations).values({ userId: owner, title: 'The heron' });
		const pages: SearchResults[] = [];
		do pages.push(await search('heron', pages.at(-1)?.next ?? undefined));
		while (pages.at(-1)!.next);
		expect(pages.map(kinds).map(({ length }) => length)).toEqual([9, 8, 3]);
		const entries = pages.flatMap(({ hits }) => hits).filter(({ kind }) => kind === 'entry');
		expect(entries.map(({ at }) => at)).toEqual(days.toReversed());
	});

	it('is not logged, whatever happens', async () => {
		const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
		const select = vi.spyOn(db, 'select').mockImplementation(() => {
			throw new Error('Down');
		});
		const response = await POST(apiEvent('POST', '/api/search', { query: 'my secret word' }));
		select.mockRestore();
		expect(response.status).toBe(500);
		expect(JSON.stringify(logged.mock.calls)).not.toContain('secret');
		logged.mockRestore();
	});

	it('opens a conversation from shortly before a message that was found', async () => {
		const target = ids[300];
		const response = await conversation(
			apiEvent('GET', `/api/conversations?conversationId=${conversationId}&fromId=${target}`)
		);
		const page = (await response.json()) as { messages: Array<{ id: string }>; hasMore: boolean };
		expect(page.messages.findIndex(({ id }) => id === target)).toBe(10);
		expect(page.hasMore).toBe(true);
		expect(page.messages).toHaveLength(10 + 1 + 40);

		// Reading on, page by page, leaves nothing out and repeats nothing.
		const read = page.messages.map(({ id }) => id);
		for (let hasNewer = true; hasNewer;) {
			const next = await conversation(
				apiEvent(
					'GET',
					`/api/conversations?conversationId=${conversationId}&afterId=${read.at(-1)}&limit=100`
				)
			);
			const later = (await next.json()) as { messages: Array<{ id: string }>; hasNewer: boolean };
			read.push(...later.messages.map(({ id }) => id));
			hasNewer = later.hasNewer;
		}
		const all = (await getMessagesByConversationId(owner, conversationId)).map(({ id }) => id);
		expect(read).toEqual(all.slice(all.indexOf(read[0])));

		const gone = await conversation(
			apiEvent(
				'GET',
				`/api/conversations?conversationId=${conversationId}&fromId=${crypto.randomUUID()}`
			)
		);
		expect(gone.status).toBe(404);
	});
});
