import '../../../cli/env-shim';
import { explainAndExit } from './explain';

const { backfillMissingMemoryEmbeddings } = await import('../memory/backfill').catch(
	explainAndExit
);
const { closeDatabase } = await import('./client');
const { getConfig } = await import('../config');

function parseLimit(argv: string[]): number {
	const index = argv.findIndex((value) => value === '--limit' || value.startsWith('--limit='));
	if (index === -1) return 100;
	const raw = argv[index].includes('=') ? argv[index].split('=', 2)[1] : argv[index + 1];
	const limit = Number(raw);
	if (!Number.isSafeInteger(limit) || limit < 1 || limit > 10_000) {
		throw new Error('Usage: bun run db:backfill-embeddings [--limit <1-10000>]');
	}
	return limit;
}

try {
	if (!getConfig().features.vectorSearch) {
		throw new Error(
			'ENABLE_VECTOR_SEARCH is off, so nobody would use the vectors. Turn it on first.'
		);
	}
	const result = await backfillMissingMemoryEmbeddings(parseLimit(process.argv.slice(2)));
	console.log(
		`Embedding backfill complete: ${result.embedded}/${result.scanned} embedded, ${result.failed} failed.`
	);
	if (result.failed) process.exitCode = 1;
} finally {
	await closeDatabase();
}
