import { lt } from 'drizzle-orm';
import { db } from '../client';
import { aiProviderLogs } from '../schema';
import type { ProviderAttempt } from '../../ai/attempts';
import { logWarn } from '../../logging';

export const PROVIDER_LOG_RETENTION_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;

let prunedAt = 0;

/** Stores how one provider request went. Bookkeeping: it must never fail or delay a reply. */
export async function recordProviderAttempt(attempt: ProviderAttempt): Promise<void> {
	try {
		const { task, ...fields } = attempt;
		await db.insert(aiProviderLogs).values({ ...fields, requestType: task });

		const now = Date.now();
		if (now - prunedAt < DAY_MS) return;
		prunedAt = now;
		await db
			.delete(aiProviderLogs)
			.where(lt(aiProviderLogs.createdAt, new Date(now - PROVIDER_LOG_RETENTION_DAYS * DAY_MS)));
	} catch {
		logWarn('ai.attempt_log_failed', { provider: attempt.provider, operation: attempt.task });
	}
}
