import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import { databaseAvailable } from './helpers/database';
import { apiEvent } from './helpers/api-event';

// The tests insert what they need; the embedding model is not part of them.
vi.mock('$lib/server/ai/embeddings', () => ({
	embeddingService: {
		getEmbedding: async () => {
			throw new Error('unavailable');
		}
	}
}));

import { DELETE, GET, POST, PUT } from '../routes/api/memories/+server';
import { POST as undo } from '../routes/api/memories/undo/+server';
import { DELETE as deleteData } from '../routes/api/data/+server';
import { POST as markNotRelevant } from '../routes/api/memories/not-relevant/+server';
import { closeDatabase, db } from '../lib/server/db/client';
import { memories } from '../lib/server/db/schema';
import { getMemory, updateMemory } from '../lib/server/db/queries/memories';
import { getOrCreateLocalUser } from '../lib/server/db/queries/users';

const fields = { type: 'personal_goal', importance: 5, confidence: 0.9 };
type Answer = {
	status: number;
	body: Record<string, never> & { error?: { code: string; message: string } };
};

async function call(
	handler: (event: never) => Response | Promise<Response>,
	method: string,
	body?: Record<string, unknown>,
	path = '/api/memories'
): Promise<Answer> {
	const response = await handler(apiEvent(method, path, body) as never);
	return { status: response.status, body: await response.json() };
}
const save = async (title: string, more: Record<string, unknown> = {}) =>
	(await call(POST, 'POST', { ...fields, title, content: `${title} is what I want.`, ...more }))
		.body.id as string;
const ongoing = async (limit = 100) =>
	(
		(await call(GET, 'GET', undefined, `/api/memories?ongoing=true&limit=${limit}`))
			.body as unknown as Array<{ title: string }>
	).map(({ title }) => title);

describe.skipIf(!databaseAvailable)('memories over the API', () => {
	const forgetAll = async () =>
		db.delete(memories).where(eq(memories.userId, (await getOrCreateLocalUser()).id));
	beforeAll(forgetAll);
	afterAll(async () => {
		await forgetAll();
		await closeDatabase();
	});

	it('lists what is still open, the most important first', async () => {
		const pottery = await save('Pottery', { importance: 9 });
		await save('Exam result', { type: 'open_thread', importance: 7 });
		await save('Jasmine tea', { type: 'preference', importance: 10 });
		const quiet = await save('Something private', { importance: 10 });
		await updateMemory((await getOrCreateLocalUser()).id, quiet, { isSensitive: true });

		expect((await ongoing()).slice(0, 2)).toEqual(['Pottery', 'Exam result']);
		expect(await ongoing()).not.toContain('Jasmine tea');
		expect(await ongoing()).not.toContain('Something private');
		expect(await ongoing(1)).toEqual(['Pottery']);

		const done = await call(PUT, 'PUT', { id: pottery, completed: true });
		expect(done.body.completedAt).not.toBeNull();
		expect(await ongoing()).not.toContain('Pottery');
		// Saying it twice does not move the date.
		const again = await call(PUT, 'PUT', { id: pottery, completed: true });
		expect(again.body.completedAt).toBe(done.body.completedAt);
		expect((await call(PUT, 'PUT', { id: pottery, completed: false })).body.completedAt).toBeNull();
		expect(await ongoing()).toContain('Pottery');
	});

	it('says what is wrong with a memory it does not keep', async () => {
		await save('Violin');
		const twice = await call(POST, 'POST', {
			...fields,
			title: 'Music',
			content: 'Violin is what I want.'
		});
		expect(twice.status).toBe(409);
		expect(twice.body.error?.message).toBe(
			'MOONDAY already remembers exactly this. It is called “Violin”.'
		);

		const secret = { ...fields, title: 'Bank', content: 'My PIN is 4821.' };
		expect((await call(POST, 'POST', secret)).body.error).toEqual({
			code: 'SENSITIVE_CONTENT',
			message: expect.stringMatching(/^This looks like a secret/)
		});
	});

	it('does not replace what the user was not shown', async () => {
		const id = await save('Chess');
		const update = { id, content: 'Chess on Fridays.', insteadOf: 'Chess is what I want.' };
		await call(PUT, 'PUT', { id, content: 'Chess, but only with Sari.' });
		const late = await call(PUT, 'PUT', update);
		expect(late.status).toBe(409);
		expect(late.body.error?.code).toBe('MEMORY_CHANGED');
		const now = { ...update, insteadOf: 'Chess, but only with Sari.' };
		expect((await call(PUT, 'PUT', now)).body.content).toBe('Chess on Fridays.');
	});

	it('lets only one of several win who replace the same words at the same moment', async () => {
		const id = await save('Kayaking');
		const answers = await Promise.all(
			[1, 2, 3, 4].map((day) =>
				call(PUT, 'PUT', {
					id,
					content: `Kayaking on day ${day}.`,
					insteadOf: 'Kayaking is what I want.'
				})
			)
		);
		expect(answers.map(({ status }) => status).sort()).toEqual([200, 409, 409, 409]);
	});

	it('leaves a finished goal finished when its words change, unless something new takes its place', async () => {
		const id = await save('Half marathon');
		await call(PUT, 'PUT', { id, completed: true });
		const { body: corrected } = await call(PUT, 'PUT', {
			id,
			content: 'Run the half marathon.',
			insteadOf: 'Half marathon is what I want.'
		});
		expect(corrected.completedAt).not.toBeNull();
		const { body } = await call(PUT, 'PUT', {
			id,
			content: 'Run a whole marathon.',
			insteadOf: 'Run the half marathon.',
			completed: false
		});
		expect(body.completedAt).toBeNull();
		expect(await ongoing()).toContain('Half marathon');
	});

	it('refuses private details in a changed memory too, and leaves it as it was', async () => {
		const id = await save('Swimming');
		const changed = await call(PUT, 'PUT', { id, content: 'I take 20 mg of fluoxetine.' });
		expect(changed.body.error?.code).toBe('SENSITIVE_CONTENT');
		const { id: userId } = await getOrCreateLocalUser();
		expect((await getMemory(userId, id))?.content).toBe('Swimming is what I want.');
	});

	it('takes a forgotten memory back as it was, once, and also when another one says the same', async () => {
		const id = await save('Sailing');
		const { id: userId } = await getOrCreateLocalUser();
		await updateMemory(userId, id, { completedAt: new Date('2026-10-01T08:00:00Z') });
		const before = await getMemory(userId, id);
		// The user kept only one of two that say the same.
		await db.insert(memories).values({ ...before!, id: crypto.randomUUID() });

		expect((await call(DELETE, 'DELETE', { id })).status).toBe(200);
		expect(await getMemory(userId, id)).toBeNull();
		expect((await call(undo, 'POST', { id })).status).toBe(200);
		expect(await getMemory(userId, id)).toEqual(before);
		expect((await call(undo, 'POST', { id })).status).toBe(404);
	});

	it('takes nothing back after everything was deleted', async () => {
		const id = await save('Rowing');
		await call(DELETE, 'DELETE', { id });
		await call(deleteData, 'DELETE', { kinds: ['moodLogs'] }, '/api/data');
		expect((await call(undo, 'POST', { id })).status).toBe(404);
	});

	it('notes that a memory did not belong', async () => {
		const id = await save('Chess');
		expect((await call(markNotRelevant, 'POST', { id })).status).toBe(200);
		const { id: userId } = await getOrCreateLocalUser();
		expect((await getMemory(userId, id))?.notRelevantCount).toBe(1);
		const unknown = await call(markNotRelevant, 'POST', { id: crypto.randomUUID() });
		expect(unknown.status).toBe(404);
	});
});
