import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';
import { insertFullUser } from './helpers/full-user';
import { startOfWeek } from '../lib/server/journal/weekly';
import { listDismissedPatterns } from '../lib/server/db/queries/patterns';

vi.hoisted(() => {
	process.env.MOONDAY_FAKE_AI = '1';
	process.env.MOONDAY_REQUIRE_LOGIN = 'true';
});

import { closeDatabase, db } from '../lib/server/db/client';
import { collectUserExport } from '../lib/server/db/queries/export';
import { createUser } from '../lib/server/db/queries/users';
import * as schema from '../lib/server/db/schema';
import type { RouteHandler } from '../lib/server/http/route';
import { loadPatterns } from '../lib/server/insights/load';
import { rememberForgotten, takeForgotten } from '../lib/server/memory/undo';
import { resetRateLimits } from '../lib/server/rateLimiter';
import { dayIn } from '../lib/time/day';
import { load as loadSettings } from '../routes/(app)/settings/+page.server';

/**
 * Two people on one installation. Somebody who is signed in sends every kind of request with the other
 * person's IDs, as if they had guessed them. No answer may contain the other's words or IDs, and the
 * other's data must be the same afterwards.
 *
 * Every endpoint has to appear in `CASES`; the first test fails for one that does not.
 */
const MARK = 'ZEBRAFINCH';

const sailor = {
	name: 'My own sailor',
	description: '',
	look: 'calm',
	traits: { warmth: 7, humor: 6, sarcasm: 3, honesty: 8, formality: 2, moralDirectness: 4 },
	guide: 'Short sentences.'
};
type Ids = {
	user: string;
	conversation: string;
	userMessage: string;
	reply: string;
	memory: string;
	mood: string;
	day: string;
	week: string;
	pattern: string;
	entry: string;
	character: string;
};
type Case = {
	body?: unknown;
	query?: string;
	params?: Record<string, string>;
	/** What the answer has to be; without it, only that it says nothing about the other person. */
	status?: number;
};

const CASES: Record<string, (theirs: Ids, mine: Ids) => Case[]> = {
	'POST /api/chat': (theirs, mine) => [
		// An ID that is not one's own is like one that does not exist: a new conversation starts.
		{ body: { message: 'Hello', stream: false, conversationId: theirs.conversation }, status: 200 },
		{ body: { message: 'Hello', stream: false, characterId: theirs.character }, status: 200 },
		{
			body: {
				message: 'x',
				stream: false,
				conversationId: theirs.conversation,
				rerollId: theirs.userMessage
			},
			status: 404
		},
		{
			body: {
				message: 'x',
				stream: false,
				conversationId: theirs.conversation,
				editId: theirs.userMessage,
				replaces: null
			},
			status: 404
		},
		{
			body: {
				message: 'x',
				stream: false,
				conversationId: mine.conversation,
				editId: theirs.userMessage,
				replaces: null
			},
			status: 404
		},
		{ body: { message: 'What do you know about tomatoes and rain?', stream: false }, status: 200 }
	],
	// Tells nothing about whose reply that is, or whether there is one; see `chat.stop.test.ts`.
	'POST /api/chat/stop': (theirs) => [{ body: { replyId: theirs.reply }, status: 204 }],
	'GET /api/conversations': (theirs, mine) => [
		{ status: 200 },
		{ query: `?conversationId=${theirs.conversation}`, status: 404 },
		{ query: `?conversationId=${mine.conversation}&beforeId=${theirs.reply}`, status: 200 }
	],
	'POST /api/conversations': (theirs, mine) => [
		// Somebody else's character is like one that does not exist: the default one answers.
		{ body: { characterId: theirs.character }, status: 201 },
		{
			body: { sourceConversationId: theirs.conversation, sourceMessageId: theirs.reply },
			status: 404
		},
		{
			body: { sourceConversationId: mine.conversation, sourceMessageId: theirs.reply },
			status: 404
		}
	],
	'PATCH /api/conversations/[id]': (theirs) => [
		{ params: { id: theirs.conversation }, body: { title: 'Mine now' }, status: 404 }
	],
	'DELETE /api/conversations/[id]': (theirs) => [
		{ params: { id: theirs.conversation }, status: 404 }
	],
	'POST /api/conversations/[id]/artifacts': (theirs) => [
		{ params: { id: theirs.conversation }, status: 404 }
	],
	'GET /api/daily-continuity': () => [{ status: 200 }],
	'GET /api/data': () => [{ status: 200 }],
	'DELETE /api/data': () => [
		{ body: { kinds: ['memories', 'moodLogs', 'reflections'] }, status: 200 },
		{ body: { everything: true }, status: 204 }
	],
	'GET /api/export': () => [{ status: 200 }, { query: '?format=markdown', status: 200 }],
	'POST /api/export': () => [{ body: { passphrase: 'tidal pools at dusk' }, status: 200 }],
	'POST /api/feedback': (theirs) => [
		{ body: { messageId: theirs.reply, feedbackType: 'helpful' }, status: 404 }
	],
	'DELETE /api/feedback': (theirs) => [{ body: { messageId: theirs.reply }, status: 404 }],
	'POST /api/import': () => [], // `backup.test.ts` restores files with another user's IDs.
	'GET /api/journal/trends': () => [{ status: 200 }],
	'GET /api/journal/weekly': () => [{ status: 200 }],
	'POST /api/journal/weekly': () => [{ status: 201 }],
	'PATCH /api/journal/weekly': (theirs) => [
		{ body: { id: theirs.week, action: 'dismiss' }, status: 404 },
		{ body: { id: theirs.week, action: 'correct', correction: 'Mine now' }, status: 404 }
	],
	'POST /api/journal/weekly/narrative': () => [{ status: 200 }],
	'GET /api/characters': () => [{ status: 200 }],
	'POST /api/characters': () => [{ body: sailor, status: 201 }],
	'PUT /api/characters': (theirs) => [{ body: { ...sailor, id: theirs.character }, status: 404 }],
	'DELETE /api/characters': (theirs) => [{ body: { id: theirs.character }, status: 404 }],
	'POST /api/characters/preview': () => [{ body: { ...sailor, message: 'Hello' }, status: 200 }],
	'GET /api/journal/entries': () => [{ status: 200 }],
	'GET /api/journal/entries/[id]': (theirs, mine) => [
		{ params: { id: theirs.entry }, status: 404 },
		{ params: { id: mine.entry }, status: 200 }
	],
	// Both have something on the same days.
	'GET /api/journal/calendar': () => [{ query: '?month=2026-10', status: 200 }],
	'GET /api/journal/days/[day]': () => [
		{ params: { day: '2026-10-01' }, status: 200 },
		{ params: { day: '2026-10-02' }, status: 200 }
	],
	'POST /api/journal/entries': (theirs) => [
		{
			body: {
				kind: 'free',
				day: '2026-10-03',
				content: 'Mine',
				moodLogId: theirs.mood,
				conversationId: theirs.conversation
			},
			status: 201
		},
		{
			body: { id: theirs.entry, kind: 'free', day: '2026-10-03', content: 'Mine' },
			status: 409
		}
	],
	'PUT /api/journal/entries': (theirs) => [
		{ body: { id: theirs.entry, content: 'Mine now' }, status: 404 },
		{
			body: { id: theirs.entry, content: 'Mine now', basedOn: '2026-10-01T08:00:00.000Z' },
			status: 404
		}
	],
	'DELETE /api/journal/entries': (theirs) => [{ body: { id: theirs.entry }, status: 404 }],
	'GET /api/insights': () => [{ status: 200 }],
	'POST /api/insights': () => [{ body: { pattern: 'topic:rain:heavier' }, status: 201 }],
	'DELETE /api/insights': (theirs) => [{ body: { id: theirs.pattern }, status: 404 }],
	'GET /api/memories': () => [{ status: 200 }],
	'POST /api/memories': (theirs) => {
		const memory = {
			type: 'preference',
			title: 'Borrowed',
			content: 'Taken from somewhere else.',
			importance: 5,
			confidence: 0.9
		};
		return [
			{ body: { ...memory, sourceConversationId: theirs.conversation }, status: 201 },
			{
				body: { ...memory, content: 'Another one.', sourceMessageId: theirs.userMessage },
				status: 201
			}
		];
	},
	'PUT /api/memories': (theirs) => [
		{ body: { id: theirs.memory, content: 'Mine now' }, status: 404 }
	],
	'DELETE /api/memories': (theirs) => [{ body: { id: theirs.memory }, status: 404 }],
	'POST /api/memories/undo': (theirs) => [{ body: { id: theirs.memory }, status: 404 }],
	'POST /api/memories/not-relevant': (theirs) => [{ body: { id: theirs.memory }, status: 404 }],
	'GET /api/mood': () => [{ status: 200 }],
	'POST /api/mood': (theirs) => [
		{ body: { id: theirs.mood, moodLabel: 'calm', moodScore: 1 }, status: 409 }
	],
	'DELETE /api/mood': (theirs) => [{ body: { id: theirs.mood }, status: 404 }],
	'GET /api/reflections': () => [{ status: 200 }],
	'POST /api/reflections': () => [{ body: { date: '2026-10-01' }, status: 201 }],
	'DELETE /api/reflections': (theirs) => [{ body: { id: theirs.day }, status: 404 }],
	'POST /api/search': (theirs) => [
		{ body: { query: MARK }, status: 200 },
		{
			body: { query: 'message', after: { page: 1, message: theirs.userMessage } },
			status: 200
		}
	],
	'GET /api/settings': () => [{ status: 200 }],
	'PATCH /api/settings': () => [{ body: { localEmergencyNumber: '112' }, status: 200 }]
};

/** Nothing here reads or writes anyone's stored data. */
const WITHOUT_USER_DATA = [
	'POST /api/context-preview',
	'POST /api/speech',
	'POST /api/transcribe',
	// Who may do what with accounts and sessions is the subject of `auth.test.ts`.
	'POST /api/session',
	'DELETE /api/session',
	'PUT /api/account/password',
	'GET /api/accounts',
	'POST /api/accounts',
	'PATCH /api/accounts/[id]',
	'DELETE /api/accounts/[id]'
];

const handlers = new Map(
	Object.entries(
		import.meta.glob<Record<string, unknown>>('../routes/api/**/+server.ts', { eager: true })
	)
		.filter(([file]) => !file.includes('/health/'))
		.flatMap(([file, module]) =>
			['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
				.filter((method) => method in module)
				.map((method) => [
					`${method} ${file.replace('../routes', '').replace('/+server.ts', '')}`,
					module[method] as RouteHandler
				])
		) as Array<[string, RouteHandler]>
);

describe('isolation of endpoints', () => {
	it('is tested for every endpoint there is', () => {
		expect([...Object.keys(CASES), ...WITHOUT_USER_DATA].sort()).toEqual(
			[...handlers.keys()].sort()
		);
	});
});

describe.skipIf(!databaseAvailable)('two people on one installation', () => {
	let theirs: Ids;
	let mine: Ids;
	let theirData: string;

	async function idsOf(userId: string): Promise<Ids> {
		const data = await collectUserExport(userId);
		const [conversation] = data.conversations;
		return {
			user: userId,
			conversation: conversation.id,
			userMessage: conversation.messages[0].id,
			reply: conversation.messages[1].id,
			memory: data.memories[0].id,
			mood: data.moodLogs[0].id,
			day: data.dailyReflections[0].id,
			week: data.weeklyReflections[0].id,
			pattern: data.dismissedPatterns[0].id,
			entry: data.journalEntries[0].id,
			character: data.characters[0].id
		};
	}
	const snapshot = async (userId: string) =>
		JSON.stringify({ ...(await collectUserExport(userId)), exportedAt: null });

	beforeAll(async () => {
		await db.delete(schema.users);
		// The older user, so that nothing works by accident for whoever was here first.
		const other = await insertFullUser({ mark: MARK, login: { username: 'mira', role: 'owner' } });
		theirs = await idsOf(other);
		theirData = await snapshot(other);
	}, 60_000);
	beforeEach(async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		vi.spyOn(console, 'error').mockImplementation(() => {});
		resetRateLimits();
		await db.delete(schema.users).where(eq(schema.users.id, mine?.user ?? theirs.week));
		mine = await idsOf(await insertFullUser({ login: { username: 'budi', role: 'member' } }));
	});
	afterAll(async () => {
		await db.delete(schema.users);
		await closeDatabase();
	});

	const signedIn = async () => {
		const [user] = await db.select().from(schema.users).where(eq(schema.users.id, mine.user));
		return { session: { user, username: 'budi', role: 'member' } };
	};

	function expectNoTrace(text: string, sent = '') {
		expect(text).not.toContain(MARK);
		for (const id of Object.values(theirs)) {
			// An ID that was part of the question tells nothing new.
			if (!sent.includes(id)) expect(text).not.toContain(id);
		}
	}

	it.each(Object.keys(CASES))('%s keeps them apart', async (endpoint) => {
		const [method, path] = endpoint.split(' ');
		const requests = CASES[endpoint](theirs, mine);
		for (const { body, query = '', params = {}, status } of requests) {
			const response = await handlers.get(endpoint)!(
				apiEvent(
					method,
					path.replace(/\[(\w+)\]/, (_, name: string) => params[name]) + query,
					body,
					{
						params,
						locals: await signedIn()
					}
				)
			);
			const text = await response.text();
			const sent = JSON.stringify({ body, query, params });
			expect([sent, response.status, status === undefined || response.status === status]).toEqual([
				sent,
				status ?? response.status,
				true
			]);
			expectNoTrace(text, sent);
			expect(await snapshot(theirs.user)).toBe(theirData);
		}
		// Nothing of the other person has found its way into what this one now has either.
		const [me] = await db.select().from(schema.users).where(eq(schema.users.id, mine.user));
		if (me) expectNoTrace(await snapshot(mine.user));
	});

	it('counts nothing of the other person, in answers that hold only numbers and days', async () => {
		const month = dayIn('UTC').slice(0, 7);
		const asked = [
			['/api/journal/calendar', `?month=${month}`],
			['/api/journal/calendar', '?month=2026-10'],
			['/api/journal/trends', ''],
			['/api/journal/weekly', ''],
			['/api/insights', ''],
			['/api/daily-continuity', ''],
			['/api/data', '']
		];
		const locals = await signedIn();
		const answers = async () => {
			const texts: string[][] = [];
			for (const [path, query] of asked) {
				const response = await handlers.get(`GET ${path}`)!(
					apiEvent('GET', path + query, undefined, { locals })
				);
				expect(response.status, path).toBe(200);
				texts.push([path + query, await response.text()]);
			}
			return texts;
		};
		const before = await answers();

		// Two months in which walks and good days go together, today included: a pattern, if anybody saw it.
		const { id: userId } = await createUser({ displayName: 'Another one' });
		await db.insert(schema.weeklyReflections).values({
			userId,
			weekStart: startOfWeek(),
			summary: 'A week of walks',
			whatHelped: 'Walks',
			whatFeltHeavy: 'Little',
			suggestedFocus: 'Walk on'
		});
		await db.insert(schema.memories).values({
			userId,
			type: 'personal_goal',
			title: 'Walk',
			content: 'Walk every day',
			importance: 5,
			confidence: 0.9
		});
		await db.insert(schema.dismissedPatterns).values({ userId, pattern: 'topic:walk:lighter' });
		expect(JSON.stringify(await listDismissedPatterns(mine.user))).not.toContain('topic:walk');
		const [conversation] = await db
			.insert(schema.conversations)
			.values({ userId, title: 'Walks' })
			.returning();
		for (let ago = 0; ago < 60; ago++) {
			const createdAt = new Date(Date.now() - ago * 24 * 60 * 60 * 1000);
			const day = dayIn('UTC', createdAt);
			const isGood = ago % 2 === 0;
			const mood = { moodScore: isGood ? 4 : -4, createdAt };
			const words = isGood ? 'A long walk by the canal' : 'Nothing but letters';
			await db.insert(schema.moodLogs).values({ userId, moodLabel: 'calm', note: words, ...mood });
			await db.insert(schema.messages).values({
				conversationId: conversation.id,
				role: 'user',
				content: words,
				emotionLabel: 'calm',
				emotionConfidence: 0.9,
				...mood
			});
			await db.insert(schema.journalEntries).values({ userId, kind: 'free', day, content: words });
			await db.insert(schema.dailyReflections).values({ userId, date: day, moodSummary: words });
		}
		try {
			const patterns = await loadPatterns(userId, 'UTC');
			expect(patterns.insights.length).toBeGreaterThan(0);
			expect(await answers()).toEqual(before);
		} finally {
			await db.delete(schema.users).where(eq(schema.users.id, userId));
		}
	});

	it('gives a memory that was just forgotten back to nobody else', async () => {
		const memory = { userId: theirs.user, id: theirs.memory, title: 'Tea' };
		rememberForgotten(theirs.user, memory as never);
		expect(takeForgotten(mine.user, theirs.memory)).toBeNull();
		expect(takeForgotten(theirs.user, theirs.memory)).toEqual(memory);
	});

	it('shows only the own profile in the settings', async () => {
		const event = apiEvent('GET', '/settings', undefined, { locals: await signedIn() });
		const data = await loadSettings(event as never);
		expect(JSON.stringify(data)).toContain('Grows tomatoes');
		expectNoTrace(JSON.stringify(data));
	});
});
