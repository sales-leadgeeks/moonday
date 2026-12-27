import { inArray, sql } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import { closeDatabase, databaseKind, db } from '../lib/server/db/client';
import { createPostgresDatabase } from '../lib/server/db/connect';
import { users } from '../lib/server/db/schema';

/** What `patches/postgres@….patch` is for. Without it, the first of these ends the whole server. */
describe.skipIf(databaseKind !== 'postgres')('a connection that is lost in a transaction', () => {
	afterAll(() => closeDatabase());

	const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	it('undoes that transaction, and nobody else notices', async () => {
		const handle = createPostgresDatabase(process.env.DATABASE_URL!, { max: 2, quiet: true });
		const others: Promise<string>[] = [];
		const undone: string[] = [];
		/** Names are stored encrypted, so only the ID finds somebody again. */
		const add = async (to: Pick<typeof db, 'insert'>) =>
			(await to.insert(users).values({ displayName: 'Tide' }).returning())[0].id;
		const lose = (isAsking: boolean) =>
			handle.db.transaction(async (tx) => {
				const [{ pid }] = (await tx.execute(sql`select pg_backend_pid() as pid`)) as unknown as {
					pid: number;
				}[];
				undone.push(await add(tx));
				const end = () => db.execute(sql`select pg_terminate_backend(${pid})`);
				if (isAsking) {
					setTimeout(end, 20);
					await tx.execute(sql`select pg_sleep(2)`);
				}
				await end();
				// These wait for a connection, and get the one that was lost, as soon as it is there again.
				for (let index = 0; index < 3; index++) {
					others.push(
						handle.db.transaction(async (other) => {
							const id = await add(other);
							await pause(40);
							return id;
						})
					);
				}
				await pause(60);
				undone.push(await add(tx));
			});
		try {
			// More often than there are connections: each of them has to come back.
			for (let round = 0; round < 4; round++) await expect(lose(round % 2 === 1)).rejects.toThrow();
			const stored = await Promise.all(others);
			const found = (ids: string[]) =>
				handle.db.select({ id: users.id }).from(users).where(inArray(users.id, ids));
			expect(await found(stored)).toHaveLength(12);
			expect(undone).toHaveLength(4);
			expect(await found(undone)).toEqual([]);
			await handle.db.delete(users).where(inArray(users.id, stored));
		} finally {
			await handle.close({ timeout: 1 });
		}
	});
});
