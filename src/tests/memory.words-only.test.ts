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
import { users } from '../lib/server/db/schema';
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
});
