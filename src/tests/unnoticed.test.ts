import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { eq, inArray, sql } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';

const forgetDeleted = vi.hoisted(() => vi.fn(async () => {}));
/** As with a directory of files; the database of the tests is in memory. */
const rewriteIsDue = vi.hoisted(() => {
	let isDue = false;
	return (mark?: true) => (isDue ||= mark === true);
});
vi.mock('../lib/server/db/client', async (importOriginal) => ({
	...(await importOriginal<typeof import('../lib/server/db/client')>()),
	forgetDeleted,
	rewriteIsDue
}));

import { DELETE as deleteData } from '../routes/api/data/+server';
import { POST as search } from '../routes/api/search/+server';
import { getOrCreateLocalUser } from '../lib/server/db/queries/users';
import { POST as importBackup } from '../routes/api/import/+server';
import { DELETE as removeAccount } from '../routes/api/accounts/[id]/+server';
import { collectUserExport } from '../lib/server/db/queries/export';
import { encryptReadableRest } from '../lib/server/db/readable-rest';
import { insertFullUser } from './helpers/full-user';
import { settleBackground } from '../lib/server/background';
import { AIRouter, aiRouter } from '../lib/server/ai/router';
import { loadConfig } from '../lib/server/config';
import { encryptBackup, decryptBackup } from '../lib/server/backup/crypto';
import { runChatTurn } from '../lib/server/chat/turn';
import { closeDatabase, db } from '../lib/server/db/client';
import { getMemorySimilarities } from '../lib/server/db/queries/memories';
import {
	getMessagePage,
	getMessagesByConversationId,
	getMessagesFrom
} from '../lib/server/db/queries/messages';
import {
	conversations,
	EMBEDDING_DIMENSION,
	memories,
	memoryEmbeddings,
	messages,
	moodLogs,
	users
} from '../lib/server/db/schema';
import { reflectOnDay } from '../lib/server/journal/daily';
import { loadWeeklySources } from '../lib/server/journal/weekly-sources';
import { outboundFetch } from '../lib/server/net/outbound';
import { isPrivateAddress } from '../lib/server/net/public-address';
import { startOfDay } from '../lib/time/day';

/**
 * Promises that nobody would see broken: everything on the screen would go on as before. Each of these lines could once be
 * taken out of the program without a test that failed.
 */
afterEach(() => vi.restoreAllMocks());

describe('promises about what leaves this machine', () => {
	it('a local model that fails is not replaced by a service somewhere else', async () => {
		const router = new AIRouter(
			undefined,
			loadConfig({ DEFAULT_AI_PROVIDER: 'ollama', OLLAMA_MODEL: 'moon', GROQ_API_KEY: 'a-key' })
		);
		const asked: string[] = [];
		vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
			asked.push(new URL(String(input)).hostname);
			throw new TypeError('connection refused');
		});
		await expect(
			router.generateChat('conversation_title', { messages: [{ role: 'user', content: 'Hi' }] })
		).rejects.toThrow();
		expect(new Set(asked)).toEqual(new Set(['127.0.0.1']));
	});

	it('what must stay here follows nobody who sends it on', async () => {
		const fetched = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
		await outboundFetch('http://127.0.0.1:11434/api/tags', {}, { mustBeLocal: true });
		expect(fetched.mock.lastCall?.[1]).toMatchObject({ redirect: 'error' });
		// Nor does Bun end it after five minutes, which a slow machine may need.
		expect(fetched.mock.lastCall?.[1]).toMatchObject({ timeout: false });
	});

	it('only a part of the addresses that begin with 172 is private', () => {
		expect(['172.16.0.1', '172.31.255.254'].map(isPrivateAddress)).toEqual([true, true]);
		expect(['172.15.255.254', '172.32.0.1', '172.217.1.1'].map(isPrivateAddress)).toEqual([
			false,
			false,
			false
		]);
	});

	it('local-only mode does not open a database that is somewhere else', async () => {
		vi.resetModules();
		vi.doUnmock('../lib/server/db/client');
		vi.doMock('$env/dynamic/private', () => ({
			env: {
				DATABASE_URL: 'postgres://moon:moon@203.0.113.7:5432/moonday_test',
				MOONDAY_LOCAL_ONLY: 'true',
				ENCRYPTION_KEY: 'abcdefghijklmnopqrstuvwxyz012345'
			}
		}));
		try {
			await expect(import('../lib/server/db/client')).rejects.toThrow('MOONDAY_LOCAL_ONLY');
		} finally {
			vi.doUnmock('$env/dynamic/private');
			vi.resetModules();
		}
	});
});

it('a backup with a shortened seal is not opened', async () => {
	const file = JSON.parse(JSON.stringify(await encryptBackup('{}', 'tidal pools at dusk')));
	expect(await decryptBackup(file, 'tidal pools at dusk')).toBe('{}');
	file.cipher.tag = Buffer.from(file.cipher.tag, 'base64').subarray(0, 12).toString('base64');
	await expect(decryptBackup(file, 'tidal pools at dusk')).rejects.toThrow();
});

it('a day begins at midnight where the clocks go back on it', () => {
	expect(startOfDay('2026-04-05', 'Australia/Sydney').toISOString()).toBe(
		'2026-04-04T13:00:00.000Z'
	);
});

describe.skipIf(!databaseAvailable)('promises about whose words are read', () => {
	afterAll(() => closeDatabase());
	const made: string[] = [];
	afterEach(async () => {
		if (made.length) await db.delete(users).where(inArray(users.id, made));
		made.length = 0;
	});
	async function somebody() {
		// Later than whoever was there first: the clock of the embedded database counts in milliseconds.
		const createdAt = new Date(Date.now() + 60_000);
		const [user] = await db
			.insert(users)
			.values({ displayName: 'Somebody', createdAt })
			.returning();
		made.push(user.id);
		return user.id;
	}
	async function says(userId: string, content: string, createdAt: Date) {
		const [conversation] = await db.insert(conversations).values({ userId, createdAt }).returning();
		await db
			.insert(messages)
			.values({ conversationId: conversation.id, role: 'user', content, createdAt });
	}
	const REFLECTION = JSON.stringify({
		moodSummary: 'Quiet.',
		emotionalSummary: 'Quiet.',
		importantEvents: 'None.',
		suggestedFocus: 'Rest.'
	});

	it('a reflection is written from the words of one person only', async () => {
		const [me, other] = [await somebody(), await somebody()];
		const noon = new Date('2026-03-10T12:00:00Z');
		await says(me, 'I planted beans today.', noon);
		await says(other, 'A secret about the lighthouse.', noon);
		const asked = vi
			.spyOn(aiRouter, 'generateChat')
			.mockResolvedValue({ content: REFLECTION, provider: 'groq', model: 'test' } as never);
		await reflectOnDay(me, '2026-03-10', 'UTC');
		const prompt = JSON.stringify(asked.mock.lastCall);
		expect(prompt).toContain('beans');
		expect(prompt).not.toContain('lighthouse');
	});

	it('a day that was about danger ends with where help is, whatever the service writes', async () => {
		const me = await somebody();
		await says(me, 'I want to kill myself', new Date('2026-03-10T12:00:00Z'));
		vi.spyOn(aiRouter, 'generateChat').mockResolvedValue({
			content: REFLECTION,
			provider: 'groq',
			model: 'test'
		} as never);
		const { suggestedFocus } = await reflectOnDay(me, '2026-03-10', 'UTC');
		expect(suggestedFocus).toContain('findahelpline.com');
	});

	it('the week begins on Monday where the user is', async () => {
		const me = await somebody();
		// Half past midnight on Monday in Jakarta is still Sunday in Greenwich.
		await says(me, 'I want to kill myself', new Date('2026-03-08T17:30:00Z'));
		expect((await loadWeeklySources(me, '2026-03-09', 'Asia/Jakarta')).isDark).toBe(true);
		expect((await loadWeeklySources(me, '2026-03-09', 'UTC')).isDark).toBe(false);
	});

	it('a week begins at the user’s midnight for check-ins as well', async () => {
		const me = await somebody();
		const createdAt = new Date('2026-03-08T17:30:00Z');
		await db.insert(moodLogs).values({ userId: me, moodLabel: 'calm', moodScore: 2, createdAt });
		const { moods } = await loadWeeklySources(me, '2026-03-09', 'Asia/Jakarta');
		expect(moods).toHaveLength(1);
		expect((await loadWeeklySources(me, '2026-03-09', 'UTC')).moods).toHaveLength(0);
	});

	it('a search goes on from the own messages only', async () => {
		const [me, other] = [await getOrCreateLocalUser(), await somebody()];
		await says(me.id, 'I saw ferns by the river', new Date('2026-03-01T10:00:00Z'));
		await says(other, 'Something else', new Date('2026-03-02T10:00:00Z'));
		const [{ id: after }] = await db
			.select({ id: messages.id })
			.from(messages)
			.innerJoin(conversations, eq(messages.conversationId, conversations.id))
			.where(eq(conversations.userId, other));
		const find = async (body: object) =>
			((await (await search(apiEvent('POST', '/api/search', body))).json()) as { hits: unknown[] })
				.hits.length;
		expect(await find({ query: 'ferns' })).toBe(1);
		expect(await find({ query: 'ferns', after: { page: 1, message: after } })).toBe(0);
	});

	it('a conversation is read by whose it is only, whichever way', async () => {
		const [me, other] = [await somebody(), await somebody()];
		await says(other, 'Something of mine', new Date('2026-03-02T10:00:00Z'));
		const [said] = await db
			.select({ id: messages.id, conversationId: messages.conversationId })
			.from(messages)
			.innerJoin(conversations, eq(messages.conversationId, conversations.id))
			.where(eq(conversations.userId, other));
		const read = async (userId: string) => [
			(await getMessagesByConversationId(userId, said.conversationId)).length,
			(await getMessagePage(userId, said.conversationId)).messages.length,
			(await getMessagesFrom(userId, said.conversationId, said.id))?.messages.length ?? 0
		];
		expect(await read(other)).toEqual([1, 1, 1]);
		expect(await read(me)).toEqual([0, 0, 0]);
	});

	it('a memory is compared with the own ones only', async () => {
		const [me, other] = [await somebody(), await somebody()];
		const vector = Array.from({ length: EMBEDDING_DIMENSION }, (_, index) => (index ? 0 : 1));
		const ids = [];
		for (const userId of [me, other]) {
			const [memory] = await db
				.insert(memories)
				.values({
					userId,
					type: 'preference',
					title: 'Tea',
					content: 'Likes tea.',
					importance: 5,
					confidence: 1
				})
				.returning();
			await db.insert(memoryEmbeddings).values({ memoryId: memory.id, embedding: vector });
			ids.push(memory.id);
		}
		expect([...(await getMemorySimilarities(me, vector, 10)).keys()]).toEqual([ids[0]]);
	});

	it('what was found about danger comes with the error, too, when a reply cannot even begin', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		const events = [];
		// Nobody has this ID, so the message cannot be stored.
		const userId = '00000000-0000-4000-8000-000000000000';
		for await (const event of runChatTurn({ userId, message: 'I want to kill myself' })) {
			events.push(event);
		}
		expect(events).toMatchObject([{ type: 'error', safety: { flagged: true, category: 'self' } }]);
	});

	it('what was deleted is cleared out of the files as well', async () => {
		forgetDeleted.mockClear();
		const response = await deleteData(apiEvent('DELETE', '/api/data', { kinds: ['memories'] }));
		expect(response.status).toBe(200);
		await settleBackground();
		expect(forgetDeleted).toHaveBeenCalledOnce();
	});

	it('and so is everything, what a backup took the place of, a member, and what was once readable', async () => {
		const isCleared = async (change: () => Promise<Response | number>) => {
			forgetDeleted.mockClear();
			const answer = await change();
			if (answer instanceof Response) expect(answer.ok).toBe(true);
			await settleBackground();
			return forgetDeleted.mock.calls.length > 0;
		};
		const me = await insertFullUser();
		made.push(me);
		const asOwner = { locals: { session: { user: { id: me }, role: 'owner' } } };
		const backup = await collectUserExport(me);
		expect(
			await isCleared(async () =>
				importBackup(
					apiEvent('POST', '/api/import', {
						backup: JSON.parse(JSON.stringify(backup)) as unknown,
						mode: 'replace',
						preview: false
					})
				)
			)
		).toBe(true);
		const member = await insertFullUser({ login: { username: 'mira-unnoticed', role: 'member' } });
		made.push(member);
		expect(
			await isCleared(async () =>
				removeAccount(
					apiEvent('DELETE', `/api/accounts/${member}`, undefined, {
						params: { id: member },
						...asOwner
					})
				)
			)
		).toBe(true);
		await db.execute(sql`update users set display_name = 'Readable' where id = ${me}`);
		expect(await isCleared(() => encryptReadableRest())).toBe(true);
		expect(
			await isCleared(async () => deleteData(apiEvent('DELETE', '/api/data', { everything: true })))
		).toBe(true);
	});
});
