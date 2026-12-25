import { afterAll, describe, expect, it } from 'vitest';
import { sql } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import { closeDatabase, db } from '../lib/server/db/client';
import { checkDatabaseReadiness } from '../lib/server/health/readiness';

describe.skipIf(!databaseAvailable)('whether the server is ready', () => {
	afterAll(() => closeDatabase());

	it('says so only when every table and column can be read, not when the database merely answers', async () => {
		expect(await checkDatabaseReadiness()).toBe(true);
		// As before the newest migration, or for a role that was granted nothing.
		await db.execute(sql`alter table messages rename column reply_to_id to not_yet`);
		try {
			expect(await checkDatabaseReadiness()).toBe(false);
		} finally {
			await db.execute(sql`alter table messages rename column not_yet to reply_to_id`);
		}
		expect(await checkDatabaseReadiness()).toBe(true);
	});
});
