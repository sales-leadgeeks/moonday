/**
 * Times the queries behind the main screens on a throwaway database holding one person's large
 * history. Run it with `bun run bench:db`; it needs `DATABASE_URL` to point at a Postgres server and
 * creates and drops its own database there.
 */
import { randomUUID } from 'node:crypto';
import postgres from 'postgres';
import { runMigrations } from '../src/lib/server/db/migrate';

const MESSAGES = 5_000;
const MEMORIES = 5_000;
const OTHER_CONVERSATIONS = 200;
const DIMENSIONS = 384;
const RUNS = 20;

const base = process.env.DATABASE_URL ?? '';
if (!/^postgres(ql)?:/.test(base)) throw new Error('DATABASE_URL must point at a Postgres server.');

const name = `moonday_test_bench_${randomUUID().replaceAll('-', '')}`;
const url = new URL(base);
url.pathname = `/${name}`;
const admin = postgres(base, { max: 1, onnotice: () => {} });
await admin.unsafe(`create database "${name}"`);
const sql = postgres(url.toString(), { max: 1, onnotice: () => {} });

function vector(seed: number): string {
	// Deterministic and spread out, which is the hard case for a similarity search.
	const values = Array.from({ length: DIMENSIONS }, (_, i) =>
		Math.sin((seed + 1) * (i + 1) * 0.37).toFixed(4)
	);
	return `[${values.join(',')}]`;
}

async function insertInChunks<T>(rows: T[], insert: (chunk: T[]) => Promise<unknown>) {
	for (let start = 0; start < rows.length; start += 500) {
		await insert(rows.slice(start, start + 500));
	}
}

async function time(label: string, query: () => Promise<unknown>): Promise<void> {
	await query();
	const samples: number[] = [];
	for (let run = 0; run < RUNS; run++) {
		const start = performance.now();
		await query();
		samples.push(performance.now() - start);
	}
	samples.sort((a, b) => a - b);
	const at = (share: number) => samples[Math.floor(samples.length * share)].toFixed(2).padStart(8);
	console.log(`${label.padEnd(46)} median ${at(0.5)} ms   p95 ${at(0.95)} ms`);
}

try {
	await runMigrations({ connectionString: url.toString() });
	const [user] = await sql`insert into users (display_name) values ('Bench') returning id`;
	const conversations = await sql`
		insert into conversations (user_id, title, updated_at)
		select ${user.id}, 'Conversation ' || n, now() - n * interval '1 hour'
		from generate_series(0, ${OTHER_CONVERSATIONS}) n returning id`;
	const long = conversations[0].id as string;
	await sql`
		insert into messages (conversation_id, role, content, emotion_label, mood_score, created_at)
		select ${long}, case when n % 2 = 0 then 'user' else 'assistant' end, repeat('x', 400), 'calm', 1,
			now() - (${MESSAGES} - n) * interval '1 minute'
		from generate_series(1, ${MESSAGES}) n`;
	await sql`
		insert into messages (conversation_id, role, content, created_at)
		select c.id, 'user', repeat('x', 400), now() - n * interval '1 day'
		from conversations c, generate_series(1, 20) n where c.id <> ${long}`;
	await sql`
		insert into mood_logs (user_id, mood_label, mood_score, created_at)
		select ${user.id}, 'calm', 1, now() - n * interval '6 hours' from generate_series(1, 3000) n`;
	const memories = await sql`
		insert into memories (user_id, type, title, content, importance, confidence, updated_at)
		select ${user.id}, 'preference', 'Memory ' || n, repeat('y', 200), 5, 0.9, now() - n * interval '1 minute'
		from generate_series(1, ${MEMORIES}) n returning id`;
	await insertInChunks(
		memories.map((memory, index) => ({ memory_id: memory.id as string, embedding: vector(index) })),
		(chunk) => sql`insert into memory_embeddings ${sql(chunk)}`
	);
	await sql`analyze`;

	const page = () =>
		sql`select * from messages where conversation_id = ${long} order by created_at desc, id desc limit 41`;
	const nearest = () => sql`
		select m.id, 1 - (e.embedding <=> ${vector(42)}::vector) as similarity
		from memories m join memory_embeddings e on e.memory_id = m.id
		where m.user_id = ${user.id} order by e.embedding <=> ${vector(42)}::vector limit 20`;

	console.log(`${MESSAGES} messages in one conversation, ${MEMORIES} memories, ${RUNS} runs each`);
	await time('newest page of the long conversation', page);
	await time(
		'conversation list',
		() => sql`select * from conversations where user_id = ${user.id} order by updated_at desc`
	);
	await time('newest page of every conversation', () =>
		Promise.all(
			conversations.map(
				({ id }) =>
					sql`select * from messages where conversation_id = ${id} order by created_at desc, id desc limit 41`
			)
		)
	);
	await time(
		'last 50 check-ins',
		() => sql`select * from mood_logs where user_id = ${user.id} order by created_at desc limit 50`
	);
	await time(
		'messages of one week',
		() => sql`
		select m.created_at from messages m join conversations c on c.id = m.conversation_id
		where c.user_id = ${user.id} and m.created_at >= now() - interval '7 days'`
	);
	await time('20 nearest memories, exact scan', nearest);

	const exact = (await nearest()).map((row) => row.id);
	const start = performance.now();
	await sql`create index bench_hnsw on memory_embeddings using hnsw (embedding vector_cosine_ops)`;
	const built = performance.now() - start;
	await sql`analyze memory_embeddings`;
	await sql`set enable_seqscan = off`;
	await time(`20 nearest memories, HNSW (built in ${built.toFixed(0)} ms)`, nearest);
	const approximate = new Set((await nearest()).map((row) => row.id));
	console.log(
		`HNSW found ${exact.filter((id) => approximate.has(id)).length} of the 20 exact matches`
	);
	await sql`drop index bench_hnsw`;
	await sql`reset enable_seqscan`;

	await time('delete a conversation of 20 messages', async () => {
		const [row] =
			await sql`select id from conversations where user_id = ${user.id} and id <> ${long} limit 1`;
		await sql`delete from conversations where id = ${row.id}`;
	});
} finally {
	await sql.end({ timeout: 5 });
	await admin.unsafe(`drop database if exists "${name}" with (force)`);
	await admin.end({ timeout: 5 });
}
