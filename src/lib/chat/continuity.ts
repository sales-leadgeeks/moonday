import { continuityTexts } from '$lib/i18n/continuity-page';
import type { DailyContinuity } from '$lib/types/continuity';

/** How MOONDAY words the opening of a day, and what the user says when they take it up. */
export function continuityWords(continuity: DailyContinuity): { prompt: string; reply: string } {
	switch (continuity.source) {
		case 'stress':
			return {
				prompt: continuityTexts.continuity.stressed,
				reply: continuityTexts.continuity.stressedPrompt
			};
		case 'thread':
			return {
				prompt: continuityTexts.continuity.thread(continuity.title),
				reply: continuityTexts.continuity.threadPrompt(continuity.title)
			};
		case 'goal':
			return {
				prompt: continuityTexts.continuity.goal(continuity.title),
				reply: continuityTexts.continuity.goalPrompt(continuity.title)
			};
		case 'conversation':
			return {
				prompt: continuityTexts.continuity.conversation(continuity.title),
				reply: continuityTexts.continuity.conversationPrompt(continuity.title)
			};
		case 'check_in':
			return {
				prompt: continuityTexts.continuity.plain,
				reply: continuityTexts.continuity.plainPrompt
			};
	}
}
