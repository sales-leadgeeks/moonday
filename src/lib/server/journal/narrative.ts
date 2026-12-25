import { currentLocale } from '$lib/i18n';
import { LOCAL_PROVIDER } from '$lib/config/provider-defaults';
import { matchesDiagnosticLanguage } from '$lib/safety/blocklist';
import { aiRouter } from '../ai/router';
import type { AIProviderName } from '../ai/types';
import { promiseWithTimeout } from '../ai/timeout';
import { MIN_NARRATIVE_POINTS } from '../emotion/narrative';
import type { EmotionWeekSummary } from '../emotion/summarize';
import { logError, logWarn } from '../logging';

const NARRATIVE_TIMEOUT_MS = 20_000;
/** A model on this machine may have to be loaded first. */
const LOCAL_TIMEOUT_MS = 120_000;
/** The prompt asks for at most 90 words; anything far past that is discarded. */
const MAX_NARRATIVE_WORDS = 140;

const systemPrompt =
	() => `You are MOONDAY, a gentle personal emotional navigator, writing a short reflection on someone's week.
You receive only aggregate numbers: mood scores on a -5 (heavier) to 5 (lighter) scale from check-ins and chat tone, the most frequent emotion labels, and notable day-to-day shifts.
Rules:
- Write at most 90 words, in second person, warm and plain.
- Use tentative language ("seemed", "leaned toward", "might"). Describe patterns in what was logged, never what the person "has".
- Never diagnose, never name or suggest a mental health condition, never mention symptoms or disorders.
- Do not give medical, clinical or therapeutic advice and do not tell the person what they should do.
- Write in ${currentLocale() === 'id' ? 'Indonesian (informal, "kamu")' : 'English'}.
- Return only the paragraph: no headings, lists, markdown or quotes.`;

function describeSummary(summary: EmotionWeekSummary) {
	const days = summary.dailyAverages
		.map((day) => `${day.date}: ${day.average === null ? 'no data' : day.average}`)
		.join(', ');
	const emotions = summary.topEmotions.length
		? summary.topEmotions
				.map((emotion) => `${emotion.label} (${Math.round(emotion.share * 100)}%)`)
				.join(', ')
		: 'none';
	const shifts = summary.notableShifts.length
		? summary.notableShifts.map((shift) => `${shift.date}: ${shift.from} to ${shift.to}`).join(', ')
		: 'none';
	return `Week starting ${summary.weekStart}.
Check-ins: ${summary.sampleSize.moods}; chat messages with a tone: ${summary.sampleSize.messages}.
Average mood: ${summary.averageMood ?? 'unknown'}; last week: ${summary.previousAverageMood ?? 'unknown'}; change: ${summary.delta ?? 'unknown'}.
Daily averages: ${days}.
Most frequent emotions: ${emotions}.
Notable shifts: ${shifts}.`;
}

function cleanNarrative(content: string) {
	const text = content
		.trim()
		.replace(/^["'“]|["'”]$/g, '')
		.trim();
	if (!text) return null;
	if (text.split(/\s+/).length > MAX_NARRATIVE_WORDS) return null;
	if (matchesDiagnosticLanguage(text)) return null;
	return text;
}

export type WeeklyNarrative = { narrative: string; source: 'ai' | 'deterministic' };

/**
 * A short reflection on the week. The model sees only aggregate numbers, and anything it gets wrong
 * (too long, diagnostic, too late, no provider) falls back to the deterministic text.
 */
export async function writeWeeklyNarrative(
	summary: EmotionWeekSummary,
	provider?: AIProviderName
): Promise<WeeklyNarrative> {
	const deterministic: WeeklyNarrative = { narrative: summary.narrative, source: 'deterministic' };
	// Too little data to reflect on: the sparse template is the honest answer.
	if (summary.sampleSize.moods + summary.sampleSize.messages < MIN_NARRATIVE_POINTS) {
		return deterministic;
	}

	const controller = new AbortController();
	try {
		const result = await promiseWithTimeout(
			aiRouter.generateChat('reflection_deep', {
				messages: [
					{ role: 'system', content: systemPrompt() },
					{ role: 'user', content: describeSummary(summary) }
				],
				provider,
				signal: controller.signal
			}),
			(provider ?? aiRouter.route('reflection_deep').provider) === LOCAL_PROVIDER
				? LOCAL_TIMEOUT_MS
				: NARRATIVE_TIMEOUT_MS,
			'Weekly narrative timed out.'
		);
		const narrative = cleanNarrative(result.content);
		if (narrative) return { narrative, source: 'ai' };
		logWarn('journal.narrative.rejected', { provider: result.provider, model: result.model });
	} catch (error) {
		controller.abort();
		logError('journal.narrative.generate_failed', error, { operation: 'generate' });
	}
	return deterministic;
}
