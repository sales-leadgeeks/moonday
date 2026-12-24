import { t } from '$lib/i18n';
import type { DailyContinuity } from '$lib/types/continuity';

/** How MOONDAY words the opening of a day, and what the user says when they take it up. */
export function continuityWords(continuity: DailyContinuity): { prompt: string; reply: string } {
	switch (continuity.source) {
		case 'stress':
			return {
				prompt: t.continuity.stressed,
				reply: t.continuity.stressedPrompt
			};
		case 'thread':
			return {
				prompt: t.continuity.thread(continuity.title),
				reply: t.continuity.threadPrompt(continuity.title)
			};
		case 'goal':
			return {
				prompt: t.continuity.goal(continuity.title),
				reply: t.continuity.goalPrompt(continuity.title)
			};
		case 'conversation':
			return {
				prompt: t.continuity.conversation(continuity.title),
				reply: t.continuity.conversationPrompt(continuity.title)
			};
		case 'check_in':
			return {
				prompt: t.continuity.plain,
				reply: t.continuity.plainPrompt
			};
	}
}
