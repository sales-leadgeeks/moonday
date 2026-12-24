import { detectResponseLanguage } from '../prompts';
import { crisisReplyGuidance, detectCrisisSignals } from '../safety/crisis';
import type { ChatTurnSafety } from './events';

export type TurnSafety = { safety: ChatTurnSafety; guidance: string };

/**
 * Runs the deterministic crisis check for one user message. Returns the `start`
 * event payload and the system-prompt guidance block, or null when not flagged.
 */
export function evaluateTurnSafety(userText: string): TurnSafety | null {
	const signal = detectCrisisSignals(userText);
	if (!signal) return null;
	const language = detectResponseLanguage(userText) === 'Indonesian' ? 'id' : 'en';
	return {
		safety: { flagged: true, category: signal.category, language },
		guidance: crisisReplyGuidance(signal.category)
	};
}

/** Appends the crisis guidance last, so it wins over the persona sections. */
export function withSafetyGuidance(systemPrompt: string, turnSafety: TurnSafety | null): string {
	return turnSafety ? `${systemPrompt}\n\n${turnSafety.guidance}` : systemPrompt;
}
