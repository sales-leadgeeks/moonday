import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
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

	/**
	 * The runtime reports its use to Microsoft unless one variable is there before it starts, and Bun, which runs MOONDAY, does
	 * not hand variables on that are set later. These tests run in Node, so a program of its own has to show it. It ends
	 * before anything would be sent.
	 */
	it('tells nobody that it is used', () => {
		const home = mkdtempSync(join(tmpdir(), 'moonday-embedding-'));
		const { PATH = '' } = process.env;
		const script = `
			import './src/cli/env-shim';
			const { embeddingService } = await import('./src/lib/server/ai/embeddings');
			console.log((await embeddingService.getEmbedding('A quiet garden')).length);
			process.exit(0);
		`;
		const env = {
			PATH,
			HOME: home,
			[EMBEDDING_CACHE_ENV]: resolve('src/tests/fixtures/tiny-model'),
			MOONDAY_LOCAL_ONLY: 'true',
			ENCRYPTION_KEY: 'abcdefghijklmnopqrstuvwxyz012345'
		};
		const { stdout, stderr } = spawnSync('bun', ['-e', script], { env, encoding: 'utf8' });
		expect(stdout, stderr).toContain(String(EMBEDDING_DIMENSION));
		// Its notebook, which begins with an ID for this machine.
		const left = readdirSync(home, { recursive: true }).map(String);
		rmSync(home, { recursive: true, force: true });
		expect(left.filter((path) => /Microsoft|onnxruntime/i.test(path))).toEqual([]);
	}, 60_000);

	it('downloads without the token of another program', async () => {
		vi.stubEnv('HF_TOKEN', 'a-token-of-somebody');
		const cache = mkdtempSync(join(tmpdir(), 'moonday-no-model-'));
		vi.stubEnv(EMBEDDING_CACHE_ENV, cache);
		const asked: Headers[] = [];
		vi.spyOn(globalThis, 'fetch').mockImplementation(async (_, init) => {
			asked.push(new Headers(init?.headers));
			return new Response(null, { status: 404 });
		});
		await new HuggingFaceEmbeddingService().prepare();
		rmSync(cache, { recursive: true, force: true });
		expect(asked.length).toBeGreaterThan(0);
		expect(asked.filter((headers) => headers.has('Authorization'))).toEqual([]);
		vi.restoreAllMocks();
		vi.unstubAllEnvs();
	});
});
