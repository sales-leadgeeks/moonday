import type { DailyContinuity } from '$lib/types/continuity';

/** How MOONDAY words the opening of a day, and what the user says when they take it up. */
export function continuityWords(continuity: DailyContinuity): { prompt: string; reply: string } {
	switch (continuity.source) {
		case 'stress':
			return {
				prompt:
					'Your last check-in carried a fair amount of stress. We can keep today small: what would make the next hour feel a little lighter?',
				reply: 'Let’s keep today small. Help me find what would make the next hour lighter.'
			};
		case 'thread':
			return {
				prompt: `This was still open: “${continuity.title}.” How did it go, or how is it going?`,
				reply: `Let’s talk about “${continuity.title}.”`
			};
		case 'goal':
			return {
				prompt: `You wanted to work on “${continuity.title}.” Would you like to choose one small next step for it today?`,
				reply: `Help me choose one small next step for “${continuity.title}.”`
			};
		case 'conversation':
			return {
				prompt: `Last time we talked about “${continuity.title}.” Would you like to go on with it?`,
				reply: `Let’s go on with “${continuity.title}.”`
			};
		case 'check_in':
			return {
				prompt: 'A new day, a small check-in. How are you arriving today?',
				reply: 'Help me check in with myself today.'
			};
	}
}
