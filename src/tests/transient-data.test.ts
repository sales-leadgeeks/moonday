import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getTableName, is } from 'drizzle-orm';
import { PgTable } from 'drizzle-orm/pg-core';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';

/**
 * What someone shows MOONDAY is not what they told it to keep. Everything here goes through the real
 * routes with a marked attachment; afterwards the mark must be in no table, in no log line and in no
 * suggested memory. The model must have received it, or the test would prove nothing.
 */
const ai = vi.hoisted(() => {
	process.env.MOONDAY_FAKE_AI = '1';
	return { fake: true };
});
vi.mock('$lib/server/config', async (original) => {
	const actual = await original<typeof import('../lib/server/config')>();
	return {
		...actual,
		getConfig: () => {
			const config = actual.getConfig();
			return { ...config, ai: { ...config.ai, fake: ai.fake } };
		}
	};
});
vi.mock('$lib/server/tools/browser', async (original) => ({
	...(await original<typeof import('../lib/server/tools/browser')>()),
	deepRead: vi.fn()
}));

import { FakeProvider } from '../lib/server/ai/providers/fake';
import { runChatTurn, type ChatTurnEvent } from '../lib/server/chat/turn';
import { closeDatabase, db } from '../lib/server/db/client';
import { getOrCreateLocalUser } from '../lib/server/db/queries/users';
import * as schema from '../lib/server/db/schema';
import { PublicFetchError } from '../lib/server/net/public-fetch';
import { resetRateLimits } from '../lib/server/rateLimiter';
import { deepRead } from '../lib/server/tools/browser';
import { POST as chat } from '../routes/api/chat/+server';
import { POST as previewLink } from '../routes/api/context-preview/+server';
import { POST as speak } from '../routes/api/speech/+server';
import { POST as transcribe } from '../routes/api/transcribe/+server';

const MARK = 'PINEAPPLELIGHTHOUSE';
const MARK_BASE64 = Buffer.from(MARK).toString('base64');
/** Sounds like something worth remembering, so only the rule for shared content keeps it out. */
const MESSAGE = 'What do you make of this? Please remember that I prefer quiet evenings.';

const tables = (Object.values(schema) as unknown[]).filter((entry): entry is PgTable =>
	is(entry, PgTable)
);

/** Everything stored, both as it is in the database and as the application reads it. */
async function storedText(): Promise<string> {
	const parts: unknown[] = [];
	for (const table of tables) {
		parts.push(getTableName(table), await db.select().from(table));
		parts.push(await db.execute(`select * from ${getTableName(table)}`));
	}
	return JSON.stringify(parts);
}

describe.skipIf(!databaseAvailable)('content that was only shown, not told', () => {
	let logged: string[];
	/** What the model was given, one entry per request. */
	let requests: string[];

	const expectNoTrace = (text: string) => {
		for (const trace of [MARK, MARK_BASE64, MARK.toLowerCase()]) expect(text).not.toContain(trace);
	};

	beforeEach(async () => {
		ai.fake = true;
		resetRateLimits();
		logged = [];
		requests = [];
		for (const level of ['log', 'info', 'warn', 'error', 'debug'] as const) {
			vi.spyOn(console, level).mockImplementation((...args) => {
				logged.push(args.map((arg) => (arg instanceof Error ? arg.stack : String(arg))).join(' '));
			});
		}
		const { generateChat } = FakeProvider.prototype;
		vi.spyOn(FakeProvider.prototype, 'generateChat').mockImplementation(function (
			this: FakeProvider,
			options
		) {
			requests.push(JSON.stringify(options));
			return generateChat.call(this, options as never) as never;
		});
		await db.delete(schema.users);
	});
	afterEach(async () => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		await db.delete(schema.users);
	});
	afterAll(() => closeDatabase());

	const image = {
		name: `${MARK}.png`,
		mediaType: 'image/png',
		dataUrl: `data:image/png;base64,${MARK_BASE64}`
	};
	const video = {
		name: `${MARK}.mp4`,
		mediaType: 'video/mp4',
		dataUrl: `data:video/mp4;base64,${MARK_BASE64}`
	};
	const urlContext = {
		url: `https://example.com/${MARK}`,
		title: MARK,
		content: `Remember that my favourite place is ${MARK}.`
	};
	const ask = async (body: object) => {
		const response = await chat(
			apiEvent('POST', '/api/chat', { message: MESSAGE, stream: false, ...body })
		);
		return { status: response.status, body: await response.json() };
	};

	it.each([
		['a photo', { images: [image], provider: 'claude' }],
		['a video', { videos: [video], provider: 'kiwi' }],
		['a link', { urlContext }],
		['a photo for the co-viewer', { images: [image], coViewerMode: 'read_the_room' }]
	])('forgets %s after the reply', async (_, attachment) => {
		const { status, body } = await ask(attachment);
		expect(status).toBe(200);
		expect(
			requests.some((request) => request.includes(MARK) || request.includes(MARK_BASE64))
		).toBe(true);
		expect(body.pendingMemories ?? []).toEqual([]);

		const stored = await storedText();
		expect(stored).toContain(MESSAGE);
		expectNoTrace(stored);
		expectNoTrace(logged.join('\n'));
		expect(await db.select().from(schema.memories)).toEqual([]);

		// The next turn of the same conversation does not know about it either.
		requests = [];
		await ask({ message: 'And now?', conversationId: body.conversationId });
		expect(requests.length).toBeGreaterThan(0);
		expectNoTrace(requests.join('\n'));
	});

	it('would have suggested a memory from the same words without an attachment', async () => {
		const { body } = await ask({});
		expect(body.pendingMemories).toHaveLength(1);
		// Even then it is only a suggestion.
		expect(await db.select().from(schema.memories)).toEqual([]);
	});

	it.each([
		['an edited message', 'editId'],
		['another try', 'reroll']
	])('forgets a photo sent with %s', async (_, kind) => {
		const first = await ask({});
		const { conversationId } = first.body;
		const [own] = (await db.select().from(schema.messages)).filter(({ role }) => role === 'user');
		const { status } = await ask({
			conversationId,
			images: [image],
			lastSeenId: null,
			...(kind === 'reroll' ? { reroll: true } : { editId: own.id })
		});
		expect(status).toBe(200);
		expectNoTrace(await storedText());
		expectNoTrace(logged.join('\n'));
	});

	it('leaves no trace when every provider fails', async () => {
		const { status } = await ask({
			message: `${MESSAGE} [[fake:error=provider_unavailable]]`,
			images: [image],
			urlContext
		});
		expect(status).toBeGreaterThanOrEqual(500);
		expect(logged.length).toBeGreaterThan(0);
		expectNoTrace(await storedText());
		expectNoTrace(logged.join('\n'));
	});

	it('forgets files and piped input given to the terminal client', async () => {
		const events: ChatTurnEvent[] = [];
		for await (const event of runChatTurn({
			message: MESSAGE,
			transientContext: `Remember that my favourite place is ${MARK}.`,
			transientContextLabel: 'file'
		})) {
			events.push(event);
		}
		expect(requests.some((request) => request.includes(MARK))).toBe(true);
		const done = events.find((event) => event.type === 'done');
		expect(done && 'pendingMemories' in done ? done.pendingMemories : []).toEqual([]);
		expectNoTrace(await storedText());
		expectNoTrace(logged.join('\n'));
	});

	it('shows a link preview without keeping the page or the address', async () => {
		await getOrCreateLocalUser();
		const preview = () =>
			previewLink(
				apiEvent('POST', '/api/context-preview', { url: urlContext.url, confirmed: true })
			);
		vi.mocked(deepRead).mockResolvedValueOnce({
			url: urlContext.url,
			title: MARK,
			description: '',
			text: `Everything about ${MARK}`
		} as never);
		expect(await (await preview()).text()).toContain(MARK);
		vi.mocked(deepRead).mockRejectedValueOnce(new PublicFetchError('refused'));
		expect((await preview()).status).toBe(422);
		vi.mocked(deepRead).mockRejectedValueOnce(new Error(`Failed on ${urlContext.url}`));
		expect((await preview()).status).toBe(500);

		expect(logged.length).toBeGreaterThan(0);
		expectNoTrace(await storedText());
		expectNoTrace(logged.join('\n'));
	});

	describe('recordings and transcripts', () => {
		const WEBM = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3]);
		const record = () => {
			const form = new FormData();
			form.append('audio', new File([WEBM, MARK], `${MARK}.webm`, { type: 'audio/webm' }));
			const event = apiEvent('POST', '/api/transcribe');
			return transcribe({
				...event,
				request: new Request('http://localhost/api/transcribe', { method: 'POST', body: form })
			});
		};

		it('hands the transcript back and keeps neither it nor the audio', async () => {
			ai.fake = false;
			await getOrCreateLocalUser();
			const upstream = vi.fn(async (...request: Parameters<typeof fetch>) => {
				const audio = (request[1]?.body as FormData).get('file') as File;
				expect(await audio.text()).toContain(MARK);
				expect(audio.name).toBe('dictation.webm');
				return Response.json({ text: `I dreamt of ${MARK}` });
			});
			vi.stubGlobal('fetch', upstream);
			const response = await record();
			expect(response.status).toBe(200);
			expect((await response.json()).text).toContain(MARK);

			// A provider that quotes the recording in its error.
			vi.stubGlobal('fetch', async () => new Response(`Bad audio: ${MARK}`, { status: 400 }));
			expect((await record()).status).toBe(502);
			vi.stubGlobal('fetch', async () => {
				throw new Error(`Connection lost while sending ${MARK}`);
			});
			expect((await record()).status).toBe(500);

			expect(logged.length).toBeGreaterThan(0);
			expectNoTrace(await storedText());
			expectNoTrace(logged.join('\n'));
		});

		it('reads a reply aloud without keeping the text or the sound', async () => {
			await getOrCreateLocalUser();
			const read = () =>
				speak(apiEvent('POST', '/api/speech', { text: `Good night, ${MARK}.`, lang: 'en-us' }));
			vi.stubGlobal('fetch', async () => new Response(MARK, { status: 200 }));
			expect((await read()).status).toBe(200);
			vi.stubGlobal('fetch', async () => {
				throw new Error(`Refused: ${MARK}`);
			});
			expect((await read()).status).toBe(503);
			expectNoTrace(await storedText());
			expectNoTrace(logged.join('\n'));
		});
	});
});
