import type { CrisisCategory } from '../../safety/crisis';

/**
 * What the AI service made of somebody's safety, for as long as it matters: when the same message is answered
 * again, while the next ones are, and on the next days, when MOONDAY would otherwise suggest going on with it. Kept in memory and nowhere else, because it is a guess about something
 * very private. After a restart the service is asked again.
 */
const MEMORY_MS = 7 * 24 * 60 * 60_000;
const MAX_MESSAGES = 5_000;

type Judgement = { danger: CrisisCategory | null; at: number };
const judgements = new Map<string, Judgement>();

/** `null` stands for "it was asked, and saw no danger". */
export function rememberJudgement(messageId: string, danger: CrisisCategory | null): void {
	// Inserted again, so that the oldest is always the first to go.
	judgements.delete(messageId);
	if (judgements.size >= MAX_MESSAGES) judgements.delete(judgements.keys().next().value!);
	judgements.set(messageId, { danger, at: Date.now() });
}

/** `undefined` when nobody has asked yet, or it was too long ago. */
export function judgementOf(messageId: string): CrisisCategory | null | undefined {
	const judgement = judgements.get(messageId);
	return judgement && Date.now() - judgement.at < MEMORY_MS ? judgement.danger : undefined;
}

export const forgetJudgement = (messageId: string) => void judgements.delete(messageId);
