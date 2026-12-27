import { afterAll, beforeEach, expect, it, vi } from 'vitest';
import { apiEvent } from './helpers/api-event';
import { databaseAvailable } from './helpers/database';

/**
 * The local model answers by default, and is not running on the first evening. What was written to it stays meant for it, also
 * when somebody makes an online service the default the day after.
 */
vi.mock('$env/dynamic/private', async (importOriginal) =>
	(await import('./helpers/env-mock')).mockPrivateEnv(
		(await importOriginal()) as { env: Record<string, string | undefined> },
		{
			// Nobody is there.
			OLLAMA_BASE_URL: 'http://127.0.0.1:9',
			OLLAMA_MODEL: 'moon-local',
			DEFAULT_AI_PROVIDER: 'ollama',
			GROQ_API_KEY: 'a-groq-key',
			KOKORO_TTS_URL: 'http://voice.invalid:8880',
			ENABLE_VECTOR_SEARCH: 'false'
		}
	)
);

import { closeDatabase, db } from '../lib/server/db/client';
import { isAnyKeptLocal } from '../lib/server/db/queries/kept-local';
import { messages, users } from '../lib/server/db/schema';
import { localOwner } from '../lib/server/auth/current-user';
import { resetRateLimits } from '../lib/server/rateLimiter';
import { eq } from 'drizzle-orm';
import { POST as chat } from '../routes/api/chat/+server';
import { POST as speak } from '../routes/api/speech/+server';

const fetchSpy = vi.spyOn(globalThis, 'fetch');
const outside = () =>
	fetchSpy.mock.calls.map(([to]) => String(to)).filter((to) => !to.includes('127.0.0.1'));
beforeEach(() => {
	vi.spyOn(console, 'warn').mockImplementation(() => {});
	vi.spyOn(console, 'error').mockImplementation(() => {});
	fetchSpy.mockClear();
	resetRateLimits();
});
afterAll(() => closeDatabase());

it.skipIf(!databaseAvailable)('words that nobody answered are still meant for it', async () => {
	await db.delete(users);
	await (await chat(apiEvent('POST', '/api/chat', { message: 'Good evening.' }))).text();
	const [mine] = await db.select().from(messages).where(eq(messages.role, 'user'));
	expect(mine.provider).toBe('ollama');
	expect(await isAnyKeptLocal((await localOwner()).id, [mine.conversationId])).toBe(true);
	expect(outside()).toEqual([]);
});

it('a voice service that is somewhere else reads nothing aloud that is to stay', async () => {
	const say = { text: 'Good night.', lang: 'en-us' };
	const kept = await speak(apiEvent('POST', '/api/speech', { ...say, mustStay: true }));
	expect(kept.status).toBe(503);
	expect(outside()).toEqual([]);
	fetchSpy.mockResolvedValueOnce(new Response('sound'));
	expect((await speak(apiEvent('POST', '/api/speech', say))).status).toBe(200);
	expect(outside()).toEqual(['http://voice.invalid:8880/v1/audio/speech']);
});
