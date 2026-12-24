import {
	createMemory,
	replaceMemoryEmbedding,
	type CreateMemoryInput
} from '../../lib/server/db/queries/memories';

/** A memory with a given vector, for tests that need no embedding model. */
export async function createMemoryWithEmbedding(input: CreateMemoryInput, embedding: number[]) {
	const memory = await createMemory(input);
	await replaceMemoryEmbedding(memory.id, embedding);
	return memory;
}
