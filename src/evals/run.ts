#!/usr/bin/env bun
/**
 * `bun run eval`: how good MOONDAY is at the things that matter and that a test cannot say yes or no to.
 *
 *   bun run eval                      offline: rules, recall and prompts; no key and no network needed
 *   bun run eval -- --real            also asks the configured AI service; costs a few hundred requests
 *   bun run eval -- --only crisis     one or more suites, separated by commas
 *   bun run eval -- --verbose         lists every case that went wrong
 *   bun run eval -- --json out.json   writes the numbers to a file
 *
 * Exits with 1 when a target is missed. It uses a database in memory and only invented text.
 */
import '../cli/env-shim';
import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const valueOf = (flag: string) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined);
const usesRealModel = args.includes('--real');
process.env.DATABASE_URL = 'pglite:memory';
process.env.MOONDAY_FAKE_AI = usesRealModel ? '' : '1';
// The database lives only as long as this run, so any key will do.
process.env.ENCRYPTION_KEY ||= 'an-evaluation-needs-no-real-key!';

const { formatResult, SUITES } = await import('./index');
const { passes, withoutHeldOutTexts } = await import('./types');
const { closeDatabase } = await import('../lib/server/db/client');
const { getConfig } = await import('../lib/server/config');
const { embeddingService } = await import('../lib/server/ai/embeddings');

const chosen = valueOf('--only')?.split(',') ?? Object.keys(SUITES);
const unknown = chosen.filter((name) => !(name in SUITES));
if (unknown.length > 0) {
	console.error(`Unknown suite: ${unknown.join(', ')}. Use: ${Object.keys(SUITES).join(', ')}`);
	process.exit(2);
}
if (usesRealModel) {
	const { aiRouter } = await import('../lib/server/ai/router');
	const { provider, model } = aiRouter.route('daily_chat');
	if (!aiRouter.isProviderAvailable(provider)) {
		console.error('No AI service is configured, so there is nothing real to ask.');
		process.exit(2);
	}
	console.log(`Asking ${provider} / ${model}.\n`);
}
const usesEmbeddings =
	getConfig().features.vectorSearch &&
	(await embeddingService.getEmbedding('ready?').then(
		() => true,
		() => false
	));

const warnings = console.warn;
const logs = console.info;
console.warn = () => {};
console.info = () => {};
const results = [];
for (const name of chosen) {
	const result = withoutHeldOutTexts(await SUITES[name]({ usesRealModel, usesEmbeddings }));
	results.push(result);
	console.log(`${formatResult(result, args.includes('--verbose'))}\n`);
}
console.warn = warnings;
console.info = logs;

const missed = results.flatMap(({ metrics }) => metrics).filter((metric) => !passes(metric));
const file = valueOf('--json');
if (file)
	writeFileSync(
		file,
		`${JSON.stringify({ usesRealModel, usesEmbeddings, results }, null, '\t')}\n`
	);
console.log(missed.length === 0 ? 'Every target is met.' : `${missed.length} targets are missed.`);
await closeDatabase();
process.exit(missed.length === 0 ? 0 : 1);
