import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { apiEvent } from './helpers/api-event';
import { databaseAvailable } from './helpers/database';
import { closeDatabase, db } from '../lib/server/db/client';
import { users } from '../lib/server/db/schema';
import { GET, POST } from '../routes/api/mood/+server';

type Log = { note: string; isAboutDanger?: true };

describe.skipIf(!databaseAvailable)('/api/mood', () => {
	beforeEach(async () => void (await db.delete(users)));
	afterAll(() => closeDatabase());

	it('says which notes of the last day nothing cheerful may stand over', async () => {
		const save = async (note: string, createdAt = new Date()) => {
			const body = { moodLabel: 'sad', moodScore: -4, note, createdAt: createdAt.toISOString() };
			return (await (await POST(apiEvent('POST', '/api/mood', body))).json()) as Log;
		};
		const long = new Date(Date.now() - 25 * 60 * 60 * 1000);
		expect((await save('I want to kill myself')).isAboutDanger).toBe(true);
		expect(await save('Soup and a walk')).not.toHaveProperty('isAboutDanger');
		expect(await save('I want to kill myself', long)).not.toHaveProperty('isAboutDanger');
		const all = (await (await GET(apiEvent('GET', '/api/mood'))).json()) as Log[];
		expect(all.map((log) => Boolean(log.isAboutDanger))).toEqual([false, true, false]);
	});
});
