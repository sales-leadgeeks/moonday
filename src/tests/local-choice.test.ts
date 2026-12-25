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
import { aiProviderLogs, conversations, users } from '../lib/server/db/schema';
import { resetRateLimits } from '../lib/server/rateLimiter';
import { POST as chat } from '../routes/api/chat/+server';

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
