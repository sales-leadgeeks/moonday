import { connect, createServer, type Socket } from 'node:net';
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
				const end = async () => {
					// These wait for a connection, and get the one that is lost, as soon as it is there again.
					for (let index = 0; index < 3; index++) {
						others.push(
							handle.db.transaction(async (other) => {
								const id = await add(other);
								await pause(40);
								return id;
							})
						);
					}
					await db.execute(sql`select pg_terminate_backend(${pid})`);
				};
				if (isAsking) {
					setTimeout(() => void end(), 20);
					await tx.execute(sql`select pg_sleep(20)`);
				}
				await end();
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

	it('gives its place back, also when it was reset', async () => {
		const { hostname, port } = new URL(process.env.DATABASE_URL!);
		const near: Socket[] = [];
		const tunnel = createServer((mine) => {
			const theirs = connect(Number(port || 5432), hostname);
			near.push(mine);
			for (const [from, to] of [
				[mine, theirs],
				[theirs, mine]
			]) {
				from.pipe(to);
				from.on('error', () => to.destroy());
				from.on('close', () => to.destroy());
			}
		});
		await new Promise<void>((resolve) => tunnel.listen(0, '127.0.0.1', resolve));
		const through = new URL(process.env.DATABASE_URL!);
		through.host = `127.0.0.1:${(tunnel.address() as { port: number }).port}`;
		// With one connection, whatever is lost is missed at once.
		const handle = createPostgresDatabase(through.href, { max: 1 });
		try {
			const lost = handle.db.transaction(async (tx) => {
				await tx.execute(sql`select 1`);
				setTimeout(() => near.at(-1)!.resetAndDestroy(), 20);
				await tx.execute(sql`select pg_sleep(2)`);
			});
			await expect(lost).rejects.toThrow();
			for (let n = 0; n < 3; n++) {
				const [row] = (await handle.db.execute(sql`select ${n}::int as n`)) as unknown as {
					n: number;
				}[];
				expect(row.n).toBe(n);
			}
		} finally {
			await handle.close({ timeout: 1 });
			tunnel.close();
		}
	});
});
