import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { EMBEDDING_CACHE_ENV, HuggingFaceEmbeddingService } from '../lib/server/ai/embeddings';
import { EMBEDDING_DIMENSION } from '../lib/server/db/schema';

/**
 * The real library and the real ONNX runtime, with a model that has no weights (`fixtures/tiny-model/make.py`).
 * Everywhere else the runtime is replaced, so an update that breaks it would go unnoticed.
 */
describe('the embedding runtime itself', () => {
	it('turns words into vectors without asking the network', async () => {
		vi.stubEnv(EMBEDDING_CACHE_ENV, resolve('src/tests/fixtures/tiny-model'));
		const fetched = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('no network here'));
		const service = new HuggingFaceEmbeddingService();
		await service.prepare();
		const [garden, again, other] = await Promise.all(
			['A quiet garden', 'a QUIET garden', 'Trains at night'].map((text) =>
				service.getEmbedding(text, { wait: false })
			)
		);
		expect(garden).toHaveLength(EMBEDDING_DIMENSION);
		expect(Math.hypot(...garden)).toBeCloseTo(1, 5);
		expect(again).toEqual(garden);
		const alike = (a: number[], b: number[]) => a.reduce((sum, x, index) => sum + x * b[index], 0);
		expect(alike(garden, other)).toBeLessThan(0.99);
		expect(fetched).not.toHaveBeenCalled();
		vi.restoreAllMocks();
		vi.unstubAllEnvs();
	});
});
