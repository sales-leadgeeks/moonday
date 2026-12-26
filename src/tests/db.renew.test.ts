import { connect, createServer, type Socket } from 'node:net';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeDatabase, databaseKind, db } from '../lib/server/db/client';
import { createPostgresDatabase } from '../lib/server/db/connect';
import { orUnreachable } from '../lib/server/db/errors';
import { users } from '../lib/server/db/schema';

const url = process.env.DATABASE_URL ?? '';

describe.skipIf(databaseKind !== 'postgres')('connections that no longer answer', () => {
	/** Stands between here and the database like a tunnel, and forgets the connections it has when told to. */
	let generation = 0;
	const tunnel = createServer((near) => {
		const { hostname, port } = new URL(url);
		const mine = generation;
		const far = connect(Number(port || 5432), hostname);
		const pass = (from: Socket, to: Socket) => {
			from.on('data', (data) => mine === generation && to.write(data));
			from.on('close', () => to.destroy());
			from.on('error', () => to.destroy());
		};
		pass(near, far);
		pass(far, near);
	});
	beforeAll(() => new Promise<void>((resolve) => tunnel.listen(0, '127.0.0.1', resolve)));
	afterAll(async () => {
		tunnel.close();
		await closeDatabase();
	});

	it('are left for new ones, which read times as the first ones did', async () => {
		const createdAt = new Date('2026-03-04T05:06:07.000Z');
		const [{ id }] = await db.insert(users).values({ displayName: 'Tide', createdAt }).returning();
		const through = new URL(url);
		through.host = `127.0.0.1:${(tunnel.address() as { port: number }).port}`;
		const handle = createPostgresDatabase(through.href, { max: 2 });
		const read = () => orUnreachable(handle.db.select().from(users).where(eq(users.id, id)), 1_000);
		try {
			expect(await read()).toMatchObject([{ createdAt }]);
			generation++;
			await expect(read()).rejects.toThrow();
			handle.renew!();
			expect(await read()).toMatchObject([{ createdAt }]);
			const told = await handle.db.transaction((tx) =>
				tx.select().from(users).where(eq(users.id, id))
			);
			expect(told).toMatchObject([{ createdAt }]);
		} finally {
			await handle.close({ timeout: 1 });
			await db.delete(users).where(eq(users.id, id));
		}
	});
});
