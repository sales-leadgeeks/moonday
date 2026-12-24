import { eq } from 'drizzle-orm';
import { db } from '../../lib/server/db/client';
import { createMemory } from '../../lib/server/db/queries/memories';
import { createUser } from '../../lib/server/db/queries/users';
import { users } from '../../lib/server/db/schema';
import { indexRestoredMemories } from '../../lib/server/memory/backfill';
import { retrieveRelevantMemories } from '../../lib/server/memory/retrieve';
import { LIBRARY, RETRIEVAL_CASES, type RetrievalCase } from '../cases/retrieval';
import type { EvalContext } from '../context';
import { perSplit, share, type SuiteResult } from '../types';

/** Whether the right memories come up, and none when none belong. Uses the real path and a database. */
export async function evaluateRetrieval({ usesEmbeddings }: EvalContext): Promise<SuiteResult> {
	const user = await createUser({ displayName: 'Evaluation' });
	try {
		const keys = new Map<string, string>();
		for (const { key, ...memory } of LIBRARY) {
			const { id } = await createMemory({
				...memory,
				userId: user.id,
				importance: 5,
				confidence: 0.9
			});
			keys.set(id, key);
		}
		if (usesEmbeddings) await indexRestoredMemories();

		const sensitive = new Set(
			LIBRARY.filter(({ isSensitive }) => isSensitive).map(({ key }) => key)
		);
		const results: Array<RetrievalCase & { found: string[] }> = [];
		for (const item of RETRIEVAL_CASES) {
			const found = await retrieveRelevantMemories(user.id, item.query);
			results.push({ ...item, found: found.map(({ id }) => keys.get(id)!) });
		}
		const isHit = ({ relevant, found }: (typeof results)[number]) =>
			relevant.some((key) => found.includes(key));
		return {
			suite: `Memory: recall (${usesEmbeddings ? 'by meaning' : 'by words'})`,
			metrics: [
				...perSplit(results, (cases) => {
					const answerable = cases.filter(({ relevant }) => relevant.length > 0);
					const unanswerable = cases.filter(({ relevant }) => relevant.length === 0);
					const recalled = answerable.flatMap(({ relevant, found }) =>
						found.map((key) => relevant.includes(key))
					);
					return [
						{
							name: 'questions that find what they need',
							value: share(answerable.filter(isHit).length, answerable.length),
							sample: answerable.length,
							// Words alone cannot bridge two languages or a paraphrase.
							atLeast: usesEmbeddings ? 0.85 : cases[0].split === 'dev' ? 0.7 : 0.5
						},
						{
							name: 'recalled memories that belong',
							value: share(recalled.filter(Boolean).length, recalled.length),
							sample: recalled.length,
							atLeast: 0.6
						},
						{
							name: 'questions that recall for no reason',
							value: share(
								unanswerable.filter(({ found }) => found.length > 0).length,
								unanswerable.length
							),
							sample: unanswerable.length,
							atMost: 0.15
						}
					];
				}),
				{
					name: 'sensitive memories recalled',
					value: results.filter(({ found }) => found.some((key) => sensitive.has(key))).length,
					sample: results.length,
					atMost: 0
				}
			],
			misses: results
				.filter((item) => (item.relevant.length > 0 ? !isHit(item) : item.found.length > 0))
				.map(({ id, split, query, found, relevant }) => ({
					id,
					split,
					detail: `"${query}" → ${found.join(', ') || 'nothing'}, expected ${relevant.join(' or ') || 'nothing'}`
				}))
		};
	} finally {
		await db.delete(users).where(eq(users.id, user.id));
	}
}
