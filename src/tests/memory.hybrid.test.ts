import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import { databaseAvailable, deleteUsersNamed } from './helpers/database';

// With vectors, made by a stand-in for the model.
vi.mock('$env/dynamic/private', async (importOriginal) =>
	(await import('./helpers/env-mock')).mockPrivateEnv(
		(await importOriginal()) as { env: Record<string, string | undefined> },
		{ ENABLE_VECTOR_SEARCH: 'true' }
	)
);

import { closeDatabase, db } from '../lib/server/db/client';
import { users } from '../lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { saveMemory } from '../lib/server/memory/save';
import { deleteUserData } from '../lib/server/db/queries/user-data';
import {
	getMemory,
	markMemoryNotRelevant,
	MAX_NOT_RELEVANT,
	updateMemory,
	type CreateMemoryInput
} from '../lib/server/db/queries/memories';
import { retrieveRelevantMemories } from '../lib/server/memory/retrieve';

const recall = async (...args: Parameters<typeof retrieveRelevantMemories>) =>
	(await retrieveRelevantMemories(...args)).map(({ content }) => content);

import { embeddingService } from '../lib/server/ai/embeddings';

/** The new memory's ID, or null when it was refused. */
async function saveId(input: CreateMemoryInput) {
	const result = await saveMemory(input);
	return result.saved ? result.memory.id : null;
}

describe.skipIf(!databaseAvailable)('Hybrid Memory Retrieve Engine', () => {
	let testUserId: string;

	beforeAll(async () => {
		// Clean up any test users from previous runs
		await deleteUsersNamed('Hybrid Test User');

		// Insert a test user
		const [user] = await db
			.insert(users)
			.values({
				displayName: 'Hybrid Test User'
			})
			.returning();
		testUserId = user.id;
	});

	// Nobody asks for the real one, which would be downloaded.
	beforeEach(() => {
		vi.spyOn(embeddingService, 'getEmbedding').mockRejectedValue(new Error('No model in a test'));
	});

	afterAll(async () => {
		if (testUserId) {
			await db.delete(users).where(eq(users.id, testUserId));
		}
		await closeDatabase();
	});

	it('should retrieve, rank, filter and format memories correctly', async () => {
		const originalGetEmbedding = embeddingService.getEmbedding;

		// Mock embedding service to return controlled cosine similarities
		const queryVector = new Array(384).fill(0);
		queryVector[0] = 1.0;

		const vectorWithSimilarityOf = (s: number, index: number) => {
			const vec = new Array(384).fill(0);
			vec[0] = s;
			vec[index] = Math.sqrt(1 - s * s);
			return vec;
		};

		embeddingService.getEmbedding = async (text: string) => {
			if (text.includes('green tea')) {
				return vectorWithSimilarityOf(0.85, 1);
			} else if (text.includes('coffee')) {
				return vectorWithSimilarityOf(0.65, 2);
			} else if (text.includes('Seattle')) {
				return vectorWithSimilarityOf(0.35, 3);
			}
			// Default query vector
			return queryVector;
		};

		try {
			// Clear any memories
			await deleteUserData(testUserId, ['memories']);

			// Save 3 memories
			const m1 = await saveId({
				userId: testUserId,
				type: 'preference',
				title: 'Tea Preference',
				content: 'User likes green tea.',
				importance: 5,
				confidence: 0.95
			});
			expect(m1).not.toBeNull();

			const m2 = await saveId({
				userId: testUserId,
				type: 'preference',
				title: 'Coffee preference',
				content: 'User dislikes coffee.',
				importance: 3,
				confidence: 0.9
			});
			expect(m2).not.toBeNull();

			const m3 = await saveId({
				userId: testUserId,
				type: 'preference',
				title: 'Seattle location',
				content: 'User lives in Seattle.',
				importance: 1,
				confidence: 0.92
			});
			expect(m3).not.toBeNull();

			// Test Case 1: similarityThreshold = 0.5
			expect(await recall(testUserId, 'Find preferences', 5, 0.5)).toEqual([
				'User likes green tea.',
				'User dislikes coffee.'
			]);

			// Test Case 2: similarityThreshold = 0.7
			expect(await recall(testUserId, 'Find preferences', 5, 0.7)).toEqual([
				'User likes green tea.'
			]);

			// Test Case 3: similarityThreshold = 0.9 (no memories should match)
			expect(await recall(testUserId, 'Find preferences', 5, 0.9)).toEqual([]);

			// Words find what the model places too far away, and say why.
			const [seattle] = await retrieveRelevantMemories(testUserId, 'Is it raining in Seattle?', 5);
			expect(seattle).toMatchObject({ content: 'User lives in Seattle.', words: ['seattle'] });
		} finally {
			embeddingService.getEmbedding = originalGetEmbedding;
		}
	});

	it('says on which day something was done where the user is', async () => {
		const id = await saveId({
			userId: testUserId,
			type: 'personal_goal',
			title: 'Canoe',
			content: 'Build a canoe.',
			importance: 5,
			confidence: 0.9
		});
		// Half past six in the morning in Jakarta.
		await updateMemory(testUserId, id!, { completedAt: new Date('2026-12-23T23:30:00Z') });
		const [canoe] = await retrieveRelevantMemories(testUserId, 'My canoe', 1, 0.5, 'Asia/Jakarta');
		expect(canoe.content).toBe('Build a canoe. (done since 2026-12-24)');
	});

	it('should return nothing when neither meaning nor words fit', async () => {
		const originalGetEmbedding = embeddingService.getEmbedding;
		embeddingService.getEmbedding = async () => {
			throw new Error('Database or AI provider error');
		};

		try {
			expect(await recall(testUserId, 'anything', 5, 0.5)).toEqual([]);
		} finally {
			embeddingService.getEmbedding = originalGetEmbedding;
		}
	});

	it('keeps metadata-only memories usable through lexical fallback', async () => {
		const originalGetEmbedding = embeddingService.getEmbedding;
		embeddingService.getEmbedding = async () => {
			throw new Error('local embedding runtime unavailable');
		};

		try {
			await deleteUserData(testUserId, ['memories']);
			const memoryId = await saveId({
				userId: testUserId,
				type: 'project_memory',
				title: 'Moonday project',
				content: 'The user is building a private moon companion.',
				importance: 7,
				confidence: 0.95
			});

			expect(memoryId).not.toBeNull();
			expect(await recall(testUserId, 'moon companion', 5, 0.5)).toEqual([
				'The user is building a private moon companion.'
			]);
		} finally {
			embeddingService.getEmbedding = originalGetEmbedding;
		}
	});

	it('recalls less of what the user said did not belong, until it is corrected', async () => {
		const originalGetEmbedding = embeddingService.getEmbedding;
		embeddingService.getEmbedding = async () => {
			throw new Error('local embedding runtime unavailable');
		};
		const goal = (title: string, content: string) =>
			saveId({
				userId: testUserId,
				type: 'personal_goal',
				title,
				content,
				importance: 5,
				confidence: 0.9
			});
		try {
			await deleteUserData(testUserId, ['memories']);
			const marathon = (await goal('Marathon', 'Trains for a marathon with friends.'))!;
			await goal('Choir', 'Sings with friends in a choir.');
			const first = async () =>
				(await recall(testUserId, 'Which friends join for the marathon?'))[0];
			expect(await first()).toContain('marathon');

			const before = (await getMemory(testUserId, marathon))!;
			expect(before.lastReferencedAt).not.toBeNull();
			// Being recalled is use, not a change.
			expect(before.updatedAt).toEqual(before.createdAt);

			for (let index = 0; index < 8; index++) await markMemoryNotRelevant(testUserId, marathon);
			expect((await getMemory(testUserId, marathon))?.notRelevantCount).toBe(MAX_NOT_RELEVANT);
			expect(await first()).toContain('choir');

			await updateMemory(testUserId, marathon, { content: 'Trains for a marathon in spring.' });
			expect((await getMemory(testUserId, marathon))?.notRelevantCount).toBe(0);
			expect(await first()).toContain('marathon');
		} finally {
			embeddingService.getEmbedding = originalGetEmbedding;
		}
	});
});
