import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { count, eq, getTableColumns, getTableName, is } from 'drizzle-orm';
import { PgTable, type PgColumn } from 'drizzle-orm/pg-core';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';
import { insertFullUser } from './helpers/full-user';
import { closeDatabase, db } from '../lib/server/db/client';
import { collectUserExport } from '../lib/server/db/queries/export';
import { getLocalUser } from '../lib/server/db/queries/users';
import * as schema from '../lib/server/db/schema';
import { resetRateLimits } from '../lib/server/rateLimiter';
import { DELETABLE, type Deletable, type PrivacyReport } from '../lib/types/privacy';
import { DELETE, GET } from '../routes/api/data/+server';

const tables = (Object.values(schema) as unknown[]).filter((entry): entry is PgTable =>
	is(entry, PgTable)
);
/** Not about a user: the characters that come with the application. */
const SHARED = new Set(['character_profiles']);

async function rowCounts(): Promise<Record<string, number>> {
	const counts: Record<string, number> = {};
	for (const table of tables) {
		const [row] = await db.select({ count: count() }).from(table);
		if (!SHARED.has(getTableName(table))) counts[getTableName(table)] = row.count;
	}
	return counts;
}
const remove = (body: unknown) => DELETE(apiEvent('DELETE', '/api/data', body));

describe.skipIf(!databaseAvailable)('/api/data', () => {
	let userId: string;

	beforeEach(async () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		resetRateLimits();
		await db.delete(schema.users);
		await db.delete(schema.aiProviderLogs);
		userId = await insertFullUser();
		await db
			.insert(schema.aiProviderLogs)
			.values({ provider: 'groq', model: 'test-model', requestType: 'daily_chat' });
	});
	afterAll(async () => {
		await db.delete(schema.users);
		await db.delete(schema.aiProviderLogs);
		await closeDatabase();
	});

	it('starts from a user with something in every table', async () => {
		for (const [table, rows] of Object.entries(await rowCounts())) {
			expect([table, rows > 0]).toEqual([table, true]);
		}
	});

	it('leaves no row of the user in any table when everything is deleted', async () => {
		const response = await remove({ everything: true });
		expect(response.status).toBe(204);
		for (const [table, rows] of Object.entries(await rowCounts())) {
			expect([table, rows]).toEqual([table, 0]);
		}
	});

	it("does not touch another user's data", async () => {
		const other = await insertFullUser();
		const before = await collectUserExport(other);
		expect((await getLocalUser())?.id).toBe(userId);

		await remove({ kinds: [...DELETABLE] });
		await remove({ everything: true });

		const after = await collectUserExport(other);
		expect({ ...after, exportedAt: null }).toEqual({ ...before, exportedAt: null });
		for (const table of tables) {
			const { userId: owner } = getTableColumns(table) as Record<string, PgColumn>;
			if (!owner) continue;
			const [left] = await db.select({ count: count() }).from(table).where(eq(owner, userId));
			expect([getTableName(table), left.count]).toEqual([getTableName(table), 0]);
		}
		// Somebody still uses this installation, so its statistics stay.
		expect((await rowCounts()).ai_provider_logs).toBe(1);
	});

	it.each<[Deletable, string[]]>([
		['conversations', ['conversations', 'messages', 'response_feedback']],
		['memories', ['memories', 'memory_embeddings']],
		['moodLogs', ['mood_logs']],
		['reflections', ['daily_reflections', 'weekly_reflections']],
		['profile', ['user_profiles']]
	])('deletes only %s when asked to', async (kind, emptied) => {
		const before = await rowCounts();
		const response = await remove({ kinds: [kind] });
		expect(response.status).toBe(200);
		const expected = Object.fromEntries(
			Object.entries(before).map(([table, rows]) => [table, emptied.includes(table) ? 0 : rows])
		);
		expect(await rowCounts()).toEqual(expected);
		if (kind === 'conversations') {
			expect(await response.json()).toMatchObject({ removed: { conversations: 2, messages: 13 } });
			const { memories } = await collectUserExport(userId);
			expect(memories.map(({ title }) => title)).toContain('Tomatoes');
		}
		if (kind === 'profile') expect((await getLocalUser())?.displayName).toBe('Local User');
	});

	it('counts what is stored and names services without revealing anything', async () => {
		const response = await GET(apiEvent('GET', '/api/data'));
		const report = (await response.json()) as PrivacyReport;
		expect(report).toMatchObject({
			stored: {
				conversations: { count: 2, since: '2026-10-01T08:00:00.000Z' },
				messages: { count: 13, since: '2026-10-01T08:02:00.000Z' },
				memories: { count: 2 },
				moodLogs: { count: 1 },
				dailyReflections: { count: 1 },
				weeklyReflections: { count: 1 }
			},
			hasProfile: true,
			services: { ai: expect.any(Array), webSearch: expect.any(Array) }
		});
		expect(JSON.stringify(report)).not.toMatch(/Mira|Harvest|key|http/i);

		await remove({ kinds: [...DELETABLE] });
		const empty = (await (await GET(apiEvent('GET', '/api/data'))).json()) as PrivacyReport;
		expect(Object.values(empty.stored)).toEqual(Array(6).fill({ count: 0, since: null }));
		expect(empty.hasProfile).toBe(false);
	});

	it('refuses to guess what should be deleted', async () => {
		for (const body of [
			{},
			{ kinds: [] },
			{ kinds: ['everything'] },
			{ everything: false },
			{ everything: true, kinds: ['memories'] }
		]) {
			expect((await remove(body)).status).toBe(400);
		}
		expect((await rowCounts()).users).toBe(1);
	});
});
