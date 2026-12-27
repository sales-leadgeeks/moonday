import { and, eq, gte, sql } from 'drizzle-orm';
import * as schema from './schema';
import { aiProviderLogs, responseFeedback } from './schema';
import { feedback } from '../../i18n/messages/feedback';
import type { ResponseFeedbackType } from '../../types/feedback';
import { safeErrorMessage } from '../security/redaction';
import { createDatabase } from './connect';
import { forTerminal } from '../../../cli/terminal';

/**
 * Reads back the two signals MOONDAY collects but does not show: response feedback, and how each
 * provider performs (answer rate, latency, error categories, fallback). Neither holds any content.
 *
 * Deliberately a script rather than a screen. The backlog asks for feedback to be
 * evaluated "offline or in aggregate", and prefers small companion moments over
 * dashboard-heavy features — so this stays out of the product surface.
 */

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
	throw new Error('DATABASE_URL is not set. `bun run setup` writes a .env with one.');
}

/** These may have come with somebody's backup. */
const named = ({ provider, model }: { provider: string | null; model: string | null }) =>
	forTerminal(`${provider ?? 'unknown'}/${model ?? 'unknown'}`);

function parseDays(argv: string[]): number {
	const flag = argv.find((arg) => arg.startsWith('--days'));
	if (!flag) return 30;
	const raw = flag.includes('=') ? flag.split('=')[1] : argv[argv.indexOf(flag) + 1];
	const parsed = Number(raw);
	return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 30;
}

function bar(count: number, total: number, width = 24): string {
	if (total <= 0) return '';
	return '█'.repeat(Math.max(1, Math.round((count / total) * width)));
}

function pct(count: number, total: number): string {
	return total > 0 ? `${Math.round((count / total) * 100)}%`.padStart(4) : '  0%';
}

async function report() {
	const days = parseDays(process.argv.slice(2));
	const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

	// Same options as db:seed/db:reset; autoMigrate only applies to PGlite URLs, and
	// MOONDAY_PGLITE_AUTO_MIGRATE=0 opts out, as in client.ts.
	const handle = await createDatabase(connectionString!, {
		schema,
		quiet: true,
		autoMigrate: process.env.MOONDAY_PGLITE_AUTO_MIGRATE !== '0'
	});
	const { db } = handle;

	try {
		console.log(`\nMOONDAY report — last ${days} days (since ${since.toISOString().slice(0, 10)})`);

		const byType = await db
			.select({
				feedbackType: responseFeedback.feedbackType,
				count: sql<number>`count(*)::int`
			})
			.from(responseFeedback)
			.where(gte(responseFeedback.createdAt, since))
			.groupBy(responseFeedback.feedbackType)
			.orderBy(sql`count(*) desc`);

		const feedbackTotal = byType.reduce((sum, row) => sum + row.count, 0);

		console.log('\nResponse feedback');
		if (feedbackTotal === 0) {
			console.log('  No feedback recorded in this window.');
		} else {
			for (const row of byType) {
				const label = feedback[row.feedbackType as ResponseFeedbackType]?.en ?? row.feedbackType;
				console.log(
					`  ${label.padEnd(16)} ${String(row.count).padStart(4)}  ${pct(row.count, feedbackTotal)}  ${bar(row.count, feedbackTotal)}`
				);
			}
			console.log(`  ${'total'.padEnd(16)} ${String(feedbackTotal).padStart(4)}`);
		}

		// Feedback split by the provider that produced the reply — the signal the
		// backlog wants for evaluating routing, and the reason provider/model are
		// denormalised onto the feedback row.
		const byProvider = await db
			.select({
				provider: responseFeedback.provider,
				model: responseFeedback.model,
				total: sql<number>`count(*)::int`,
				helpful: sql<number>`count(*) filter (where ${responseFeedback.feedbackType} = 'helpful')::int`
			})
			.from(responseFeedback)
			.where(gte(responseFeedback.createdAt, since))
			.groupBy(responseFeedback.provider, responseFeedback.model)
			.orderBy(sql`count(*) desc`);

		if (byProvider.length > 0) {
			console.log('\nFeedback by provider');
			for (const row of byProvider) {
				const name = named(row);
				console.log(
					`  ${name.padEnd(38)} ${String(row.total).padStart(4)} rated  ${pct(row.helpful, row.total)} helpful`
				);
			}
		}

		const answered = sql`${aiProviderLogs.outcome} = 'ok'`;
		const reliability = await db
			.select({
				provider: aiProviderLogs.provider,
				model: aiProviderLogs.model,
				requests: sql<number>`count(*)::int`,
				answered: sql<number>`count(*) filter (where ${answered})::int`,
				cancelled: sql<number>`count(*) filter (where ${aiProviderLogs.outcome} = 'cancelled')::int`,
				asFallback: sql<number>`count(*) filter (where ${aiProviderLogs.fallbackFrom} is not null)::int`,
				medianLatency: sql<
					number | null
				>`(percentile_cont(0.5) within group (order by ${aiProviderLogs.latencyMs}) filter (where ${answered}))::int`,
				slowLatency: sql<
					number | null
				>`(percentile_cont(0.95) within group (order by ${aiProviderLogs.latencyMs}) filter (where ${answered}))::int`,
				firstToken: sql<
					number | null
				>`(percentile_cont(0.5) within group (order by ${aiProviderLogs.firstTokenMs}) filter (where ${answered}))::int`,
				inputTokens: sql<number>`coalesce(sum(${aiProviderLogs.inputTokens}), 0)::int`,
				outputTokens: sql<number>`coalesce(sum(${aiProviderLogs.outputTokens}), 0)::int`
			})
			.from(aiProviderLogs)
			.where(gte(aiProviderLogs.createdAt, since))
			.groupBy(aiProviderLogs.provider, aiProviderLogs.model)
			.orderBy(sql`count(*) desc`);

		console.log('\nProvider reliability');
		if (reliability.length === 0) {
			console.log('  No requests logged in this window.');
		} else {
			const ms = (value: number | null) => (value === null ? 'n/a' : `${value}ms`);
			for (const row of reliability) {
				// A reply the user stopped says nothing about the provider.
				const settled = row.requests - row.cancelled;
				console.log(
					`  ${named(row).padEnd(38)} ${String(row.requests).padStart(4)} req  ` +
						`${pct(row.answered, settled)} answered  median ${ms(row.medianLatency)}  ` +
						`p95 ${ms(row.slowLatency)}  first token ${ms(row.firstToken)}`
				);
				console.log(
					`  ${''.padEnd(38)} ${pct(row.asFallback, row.requests)} as fallback  ` +
						`tokens ${row.inputTokens} in / ${row.outputTokens} out`
				);
			}
		}

		const failures = await db
			.select({
				provider: aiProviderLogs.provider,
				category: aiProviderLogs.errorCategory,
				count: sql<number>`count(*)::int`
			})
			.from(aiProviderLogs)
			.where(and(gte(aiProviderLogs.createdAt, since), eq(aiProviderLogs.outcome, 'error')))
			.groupBy(aiProviderLogs.provider, aiProviderLogs.errorCategory)
			.orderBy(sql`count(*) desc`);
		if (failures.length > 0) {
			console.log('\nProvider failures');
			for (const row of failures) {
				console.log(
					`  ${`${row.provider} ${row.category ?? 'unknown'}`.padEnd(38)} ${String(row.count).padStart(4)}`
				);
			}
		}

		console.log('');
	} finally {
		await handle.close();
	}
}

report().catch((error) => {
	console.error(`Failed to build report: ${safeErrorMessage(error)}`);
	process.exit(1);
});
