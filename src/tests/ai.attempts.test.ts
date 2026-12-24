import { afterAll, describe, expect, it, vi } from 'vitest';
import { desc, eq } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import type { ProviderAttempt } from '../lib/server/ai/attempts';
import { AIRouter } from '../lib/server/ai/router';
import { loadConfig } from '../lib/server/config';
import { closeDatabase, db } from '../lib/server/db/client';
import {
	PROVIDER_LOG_RETENTION_DAYS,
	recordProviderAttempt
} from '../lib/server/db/queries/provider-logs';
import { aiProviderLogs } from '../lib/server/db/schema';

function recordingRouter() {
	const attempts: ProviderAttempt[] = [];
	const router = new AIRouter(undefined, loadConfig({ MOONDAY_FAKE_AI: '1' }), (attempt) =>
		attempts.push(attempt)
	);
	return { router, attempts };
}

const ask = (content: string) => ({ messages: [{ role: 'user' as const, content }] });

async function readAll(stream: AsyncGenerator<unknown, unknown, unknown>) {
	while (!(await stream.next()).done);
}

describe('provider attempts', () => {
	it('records a streamed reply once, with timing and usage but none of its words', async () => {
		const { router, attempts } = recordingRouter();
		await readAll(
			await router.generateChat('daily_chat', {
				...ask('[[fake:slow=5]] my private diary'),
				stream: true
			})
		);
		expect(attempts).toEqual([
			{
				provider: 'groq',
				model: 'openai/gpt-oss-20b',
				task: 'daily_chat',
				outcome: 'ok',
				fallbackFrom: undefined,
				firstTokenMs: expect.any(Number),
				latencyMs: expect.any(Number),
				inputTokens: expect.any(Number),
				outputTokens: expect.any(Number)
			}
		]);
		expect(attempts[0].latencyMs).toBeGreaterThan(attempts[0].firstTokenMs!);
		expect(JSON.stringify(attempts)).not.toContain('diary');
	});

	it('records the failure and the provider that took over', async () => {
		const { router, attempts } = recordingRouter();
		await router.generateChat('daily_chat', ask('[[fake:down=groq]] hi'));
		expect(attempts).toMatchObject([
			{ provider: 'groq', outcome: 'error', errorCategory: 'provider_unavailable' },
			{ provider: 'kiwi', outcome: 'ok', fallbackFrom: 'groq' }
		]);
	});

	it('tells a broken stream from one the reader left', async () => {
		const { router, attempts } = recordingRouter();
		const cut = await router.generateChat('daily_chat', { ...ask('[[fake:cut]] a'), stream: true });
		await expect(readAll(cut)).rejects.toThrow();
		const left = await router.generateChat('daily_chat', { ...ask('a'), stream: true });
		await left.next();
		await left.return(undefined as never);
		expect(attempts).toMatchObject([
			{ outcome: 'error', errorCategory: 'provider_unavailable' },
			{ outcome: 'cancelled' }
		]);
		expect(attempts).toHaveLength(2);
	});
});

describe.skipIf(!databaseAvailable)('provider attempt log', () => {
	afterAll(() => closeDatabase());

	it('stores an attempt and forgets old ones', async () => {
		const old = new Date(Date.now() - (PROVIDER_LOG_RETENTION_DAYS + 1) * 24 * 60 * 60 * 1000);
		const [stale] = await db
			.insert(aiProviderLogs)
			.values({ provider: 'groq', model: 'old', requestType: 'daily_chat', createdAt: old })
			.returning();

		await recordProviderAttempt({
			provider: 'kiwi',
			model: 'attempt-log-test',
			task: 'conversation_title',
			outcome: 'error',
			errorCategory: 'timeout',
			latencyMs: 1200,
			fallbackFrom: 'groq'
		});

		const [stored] = await db
			.select()
			.from(aiProviderLogs)
			.where(eq(aiProviderLogs.model, 'attempt-log-test'))
			.orderBy(desc(aiProviderLogs.createdAt))
			.limit(1);
		expect(stored).toMatchObject({
			requestType: 'conversation_title',
			outcome: 'error',
			errorCategory: 'timeout',
			fallbackFrom: 'groq',
			latencyMs: 1200
		});
		expect(await db.select().from(aiProviderLogs).where(eq(aiProviderLogs.id, stale.id))).toEqual(
			[]
		);
		await db.delete(aiProviderLogs).where(eq(aiProviderLogs.id, stored.id));
	});

	it('never fails the reply it describes', async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		const insert = vi.spyOn(db, 'insert').mockImplementation(() => {
			throw new Error('database is down');
		});
		await expect(
			recordProviderAttempt({
				provider: 'groq',
				model: 'm',
				task: 'daily_chat',
				outcome: 'ok',
				latencyMs: 1
			})
		).resolves.toBeUndefined();
		insert.mockRestore();
	});
});
