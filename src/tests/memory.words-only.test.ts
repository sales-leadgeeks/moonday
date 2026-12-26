import { afterAll, describe, expect, it, vi } from 'vitest';
import { databaseAvailable, deleteUsersNamed } from './helpers/database';

vi.mock('$env/dynamic/private', async (importOriginal) =>
	(await import('./helpers/env-mock')).mockPrivateEnv(
		(await importOriginal()) as { env: Record<string, string | undefined> },
		{ ENABLE_VECTOR_SEARCH: 'false', MOONDAY_FAKE_AI: '1' }
	)
);

import { embeddingService } from '../lib/server/ai/embeddings';
import { runChatTurn } from '../lib/server/chat/turn';
import { closeDatabase, db } from '../lib/server/db/client';
import { createMemory } from '../lib/server/db/queries/memories';
import { users } from '../lib/server/db/schema';
import { findRelevantMemories } from '../lib/server/memory/retrieve';
import { saveMemory } from '../lib/server/memory/save';

describe.skipIf(!databaseAvailable)('without the vector search', () => {
	const NAME = 'Words Only Test User';
	afterAll(async () => {
		await deleteUsersNamed(NAME);
		await closeDatabase();
	});

	it('memories are found by their words, and no model is loaded', async () => {
		const embed = vi.spyOn(embeddingService, 'getEmbedding');
		const [{ id: userId }] = await db.insert(users).values({ displayName: NAME }).returning();
		await saveMemory({
			userId,
			type: 'relationship_context',
			title: 'Sister Dewi',
			content: 'My sister Dewi lives in Bandung.',
			importance: 7,
			confidence: 0.9
		});
		for await (const event of runChatTurn({ userId, message: 'Dewi called today.' })) {
			if (event.type !== 'start') continue;
			expect(event.usedMemories.map(({ title }) => title)).toEqual(['Sister Dewi']);
		}
		expect(embed).not.toHaveBeenCalled();
	});

	it('what would not be kept today is not brought up either', async () => {
		const [{ id: userId }] = await db.insert(users).values({ displayName: NAME }).returning();
		// As an earlier release stored them, or a backup brings them.
		const kept = { userId, type: 'preference' as const, importance: 9, confidence: 0.9 };
		await createMemory({ ...kept, title: 'Bank', content: 'My bank PIN is 4821.' });
		await createMemory({ ...kept, title: 'Medicine', content: 'I take sertraline at the bank.' });
		await createMemory({ ...kept, title: 'Bank clerk', content: 'The bank clerk is called Budi.' });
		const found = await findRelevantMemories(userId, 'I am going to the bank, what was my PIN?');
		expect(found.map(({ title }) => title)).toEqual(['Bank clerk']);
	});
});
