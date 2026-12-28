import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { composeEntry, guideFor, guides } from '../lib/reflections/guides';
import { ENTRY_KINDS, MAX_ENTRY_LENGTH } from '../lib/types/journal';
import { closeDatabase, db } from '../lib/server/db/client';
import { createConversation, deleteConversation } from '../lib/server/db/queries/conversations';
import { getOrCreateLocalUser } from '../lib/server/db/queries/users';
import { journalEntries, moodLogs } from '../lib/server/db/schema';
import { DELETE, GET, POST, PUT } from '../routes/api/journal/entries/+server';
import { apiEvent } from './helpers/api-event';
import { databaseAvailable } from './helpers/database';

describe('guided reflections', () => {
	it('covers every kind of entry but free writing, once', () => {
		expect(['free', ...guides().map(({ kind }) => kind)].sort()).toEqual([...ENTRY_KINDS].sort());
		expect(guideFor('evening')?.title).toBe('Let the day go');
		expect(guideFor('free')).toBeUndefined();
		expect(guideFor('nonsense')).toBeUndefined();
	});

	it('asks and never prescribes, diagnoses or promises', () => {
		for (const guide of guides()) {
			expect(guide.steps.length).toBeGreaterThanOrEqual(3);
			for (const { question, hint } of guide.steps) {
				expect(question).toMatch(/\?$/);
				expect(hint).not.toBe('');
			}
			const text = JSON.stringify(guide);
			expect(text).not.toMatch(
				/therap|treat(?:ment|s)|diagnos|disorder|symptom|cure|heal|you should|you must|proven/i
			);
		}
	});

	it('keeps only what was answered, in order, with its question', () => {
		const guide = guideFor('gratitude')!;
		expect(composeEntry(guide, ['  Sun on the desk ', '', 'I called back'])).toBe(
			`${guide.steps[0].question}\nSun on the desk\n\n${guide.steps[2].question}\nI called back`
		);
		expect(composeEntry(guide, [' ', ''])).toBe('');
	});
});

describe.skipIf(!databaseAvailable)('journal entries over the API', () => {
	let userId: string;
	beforeAll(async () => {
		({ id: userId } = await getOrCreateLocalUser());
	});
	afterAll(() => closeDatabase());

	type Handler = (event: never) => Response | Promise<Response>;
	async function call(handler: Handler, method: string, body?: unknown, query = '') {
		const response = await handler(
			apiEvent(method, `/api/journal/entries${query}`, body as Record<string, unknown>) as never
		);
		return { status: response.status, body: await response.json() };
	}
	const entry = { kind: 'free', day: '2026-05-03', content: 'A quiet morning.' };

	it('keeps, lists by day, changes and deletes an entry', async () => {
		await db.delete(journalEntries);
		const first = await call(POST, 'POST', entry);
		expect(first).toMatchObject({ status: 201, body: { ...entry, isDraft: false, title: null } });
		await call(POST, 'POST', { ...entry, day: '2026-05-10', content: 'A loud one.' });

		const may = await call(GET, 'GET', undefined, '?from=2026-05-01&to=2026-05-31');
		expect(may.body.map(({ day }: { day: string }) => day)).toEqual(['2026-05-10', '2026-05-03']);
		const early = await call(GET, 'GET', undefined, '?from=2026-05-01&to=2026-05-05');
		expect(early.body).toHaveLength(1);

		const { id } = first.body;
		const changed = await call(PUT, 'PUT', { id, title: 'Sunday', content: 'Quiet, then rain.' });
		expect(changed.body).toMatchObject({
			title: 'Sunday',
			content: 'Quiet, then rain.',
			day: entry.day
		});
		expect((await call(DELETE, 'DELETE', { id })).status).toBe(200);
		expect((await call(DELETE, 'DELETE', { id })).status).toBe(404);
	});

	it('makes one entry of a request that is repeated because its answer got lost', async () => {
		const id = crypto.randomUUID();
		const first = await call(POST, 'POST', { ...entry, id });
		const again = await call(POST, 'POST', { ...entry, id });
		expect(first.body.id).toBe(id);
		expect(again).toEqual(first);
		// Not when the entry has gone on since.
		await call(PUT, 'PUT', { id, content: 'More words.' });
		expect((await call(POST, 'POST', { ...entry, id })).status).toBe(409);
	});

	it('finishes a draft although the answer to its first save got lost', async () => {
		const id = crypto.randomUUID();
		await call(POST, 'POST', { ...entry, id, isDraft: true });
		const done = await call(POST, 'POST', { ...entry, id, isDraft: false, day: '2026-10-02' });
		expect(done).toMatchObject({ status: 201, body: { id, isDraft: false, day: '2026-10-02' } });
	});

	it('never lets one device silently replace what another one wrote', async () => {
		const { body: opened } = await call(POST, 'POST', entry);
		const onLaptop = await call(PUT, 'PUT', {
			id: opened.id,
			basedOn: opened.updatedAt,
			content: 'A quiet morning, and three more paragraphs.'
		});
		expect(onLaptop.status).toBe(200);
		// The phone still has the version from before.
		const onPhone = await call(PUT, 'PUT', {
			id: opened.id,
			basedOn: opened.updatedAt,
			content: 'A quiet morning!'
		});
		expect(onPhone).toMatchObject({ status: 409, body: { error: { code: 'ENTRY_CHANGED' } } });
		const goesOn = await call(PUT, 'PUT', {
			id: opened.id,
			basedOn: onLaptop.body.updatedAt,
			content: 'A quiet morning, three more paragraphs, and this.'
		});
		expect(goesOn.status).toBe(200);
	});

	it('takes the longest entry in every script', async () => {
		const content = '\u{1f319}'.repeat(MAX_ENTRY_LENGTH / 2);
		expect((await call(POST, 'POST', { ...entry, content })).status).toBe(201);
	});

	it('lets a draft be empty, and nothing else', async () => {
		expect((await call(POST, 'POST', { ...entry, content: '  ' })).status).toBe(400);
		const draft = await call(POST, 'POST', { ...entry, content: '', isDraft: true });
		expect(draft.status).toBe(201);
		const { id } = draft.body;
		expect((await call(PUT, 'PUT', { id, content: ' ', isDraft: false })).status).toBe(400);
		expect((await call(PUT, 'PUT', { id, content: 'Now', isDraft: false })).status).toBe(200);
	});

	it('refuses what cannot be an entry', async () => {
		for (const wrong of [
			{ ...entry, day: '3 May' },
			{ ...entry, kind: 'diagnosis' },
			{ ...entry, content: 'x'.repeat(MAX_ENTRY_LENGTH + 1) },
			{ kind: 'free', day: '2026-05-03' }
		]) {
			expect((await call(POST, 'POST', wrong)).status).toBe(400);
		}
	});

	it('points at a check-in and a conversation, and outlives both', async () => {
		const [mood] = await db
			.insert(moodLogs)
			.values({ userId, moodLabel: 'calm', moodScore: 2 })
			.returning();
		const conversation = await createConversation({ userId, title: 'Rain' });
		const linked = await call(POST, 'POST', {
			...entry,
			moodLogId: mood.id,
			conversationId: conversation.id
		});
		expect(linked.body).toMatchObject({ moodLogId: mood.id, conversationId: conversation.id });

		await deleteConversation(userId, conversation.id);
		const [after] = (await call(GET, 'GET', undefined, '?from=2026-05-03&to=2026-05-03')).body;
		expect(after).toMatchObject({ id: linked.body.id, moodLogId: mood.id, conversationId: null });

		const nowhere = await call(POST, 'POST', { ...entry, conversationId: crypto.randomUUID() });
		expect(nowhere.body.conversationId).toBeNull();
	});

	it('is kept when its conversation is deleted in the same moment', async () => {
		const conversation = await createConversation({ userId, title: 'Rain' });
		const insert = vi.spyOn(db, 'insert').mockImplementationOnce(() => {
			throw Object.assign(new Error('violates foreign key constraint'), { code: '23503' });
		});
		try {
			const kept = await call(POST, 'POST', { ...entry, conversationId: conversation.id });
			expect([kept.status, kept.body.content]).toEqual([201, entry.content]);
			expect(insert).toHaveBeenCalledTimes(2);
		} finally {
			insert.mockRestore();
			await deleteConversation(userId, conversation.id);
		}
	});
});
