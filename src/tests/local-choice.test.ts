import { afterAll, beforeEach, expect, it, vi } from 'vitest';
import { apiEvent } from './helpers/api-event';
import { databaseAvailable } from './helpers/database';

/**
 * Somebody chose the local model for a conversation, in an installation where online services are set up as well. Their words
 * stay here, also those that go around with a reply: its tone, its title, what to remember, and the recap.
 */
const ollama = await vi.hoisted(async () => {
	const { startOllama } = await import('./helpers/ollama-server');
	return startOllama();
});
vi.mock('$env/dynamic/private', async (importOriginal) =>
	(await import('./helpers/env-mock')).mockPrivateEnv(
		(await importOriginal()) as { env: Record<string, string | undefined> },
		{
			OLLAMA_BASE_URL: ollama.url,
			OLLAMA_MODEL: 'moon-local',
			DEFAULT_AI_PROVIDER: 'groq',
			DEFAULT_AI_MODEL: 'openai/gpt-oss-20b',
			GROQ_API_KEY: 'a-groq-key',
			ANTHROPIC_API_KEY: 'a-claude-key',
			// So little that the first messages are soon due for a recap.
			MOONDAY_HISTORY_TOKENS: '500',
			ENABLE_VECTOR_SEARCH: 'false'
		}
	)
);

import { settleBackground } from '../lib/server/background';
import { closeDatabase, db } from '../lib/server/db/client';
import { aiProviderLogs, conversations, messages, users } from '../lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';
import { resetRateLimits } from '../lib/server/rateLimiter';
import { POST as chat } from '../routes/api/chat/+server';
import { POST as recap } from '../routes/api/conversations/[id]/artifacts/+server';
import { runChatTurn } from '../lib/server/chat/turn';

const fetchSpy = vi.spyOn(globalThis, 'fetch');
beforeEach(() => {
	vi.spyOn(console, 'warn').mockImplementation(() => {});
	vi.spyOn(console, 'error').mockImplementation(() => {});
	resetRateLimits();
});
afterAll(async () => {
	await ollama.stop();
	await closeDatabase();
});

it.skipIf(!databaseAvailable)(
	'asks nobody else about a word of it',
	async () => {
		await db.delete(users);
		await db.delete(aiProviderLogs);
		const words = 'I want to learn to bake bread this winter, please remember that. ';
		let conversationId: string | undefined;
		for (let turn = 0; turn < 4; turn++) {
			const response = await chat(
				apiEvent('POST', '/api/chat', {
					provider: 'ollama',
					conversationId,
					message: `${turn}: ${words.repeat(12)}`
				})
			);
			expect(await response.text()).toContain('machine ');
			await settleBackground();
			[{ id: conversationId }] = await db.select().from(conversations);
		}

		const asked = await db.select().from(aiProviderLogs);
		expect(new Set(asked.map(({ requestType }) => requestType))).toEqual(
			new Set([
				'daily_chat',
				'emotional_reason',
				'conversation_title',
				'memory_extract',
				'conversation_summary'
			])
		);
		expect(new Set(asked.map(({ provider }) => provider))).toEqual(new Set(['ollama']));
		const visited = fetchSpy.mock.calls.map(([input]) => new URL(String(input)).origin);
		expect(new Set(visited)).toEqual(new Set([ollama.url]));
	},
	60_000
);

/** The choice is kept in one browser. The phone, the terminal and whoever signs in again there know nothing of it. */
it.skipIf(!databaseAvailable)(
	'goes on with it where nobody has chosen, until somebody does',
	async () => {
		await db.delete(users);
		await db.delete(aiProviderLogs);
		fetchSpy.mockClear();
		const say = async (body: Record<string, unknown>) => {
			const response = await chat(
				apiEvent('POST', '/api/chat', { message: 'It is late again.', ...body })
			);
			await response.text();
			await settleBackground();
		};
		await say({ provider: 'ollama' });
		const [{ id: conversationId }] = await db.select().from(conversations);
		await say({ conversationId });
		const [{ id: rerollId }] = await db
			.select()
			.from(messages)
			.where(eq(messages.role, 'user'))
			.orderBy(desc(messages.createdAt))
			.limit(1);
		await say({ conversationId, rerollId });
		await recap(
			apiEvent('POST', `/api/conversations/${conversationId}/artifacts`, undefined, {
				params: { id: conversationId }
			})
		);
		for await (const event of runChatTurn({ conversationId, message: 'From the terminal.' }))
			void event;
		await settleBackground();
		const visited = () =>
			new Set(fetchSpy.mock.calls.map(([input]) => new URL(String(input)).origin));
		expect(visited()).toEqual(new Set([ollama.url]));

		// A choice that was made for something else comes along with every message, from a browser that may not know better.
		await say({ conversationId, provider: 'groq' });
		await recap(
			apiEvent('POST', `/api/conversations/${conversationId}/artifacts?provider=groq`, undefined, {
				params: { id: conversationId }
			})
		);
		expect(visited()).toEqual(new Set([ollama.url]));

		// Nobody is held to it. The answer does not matter here, only who was asked.
		fetchSpy.mockResolvedValue(new Response('{}', { status: 401 }));
		await say({ conversationId, provider: 'groq', isChosenHere: true });
		expect(visited()).toContain('https://api.groq.com');
	},
	60_000
);
