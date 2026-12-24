import type { ExtractedMemory } from '../memory/types';
import type { CrisisCategory } from '../safety/crisis';
import type { ChatTurnError } from './errors';

/**
 * Present on a `start` event only when the deterministic crisis check flagged the
 * user's message. Never persisted and never carries the matched text.
 */
export type ChatTurnSafety = { flagged: true; category: CrisisCategory; language: 'en' | 'id' };

export type ChatTurnEvent =
	| {
			type: 'start';
			conversationId: string;
			conversationTitle: string | null;
			userMessageId: string;
			emotion: { primaryEmotion: string; moodScore: number; confidence?: number };
			usedMemories: Array<{ id: string; title: string; type: string }>;
			safety?: ChatTurnSafety;
	  }
	| { type: 'token'; content: string }
	| { type: 'status'; message: string }
	| {
			type: 'done';
			conversationId: string;
			/** A title generated in this turn, otherwise `null`. */
			conversationTitle: string | null;
			assistantMessageId: string;
			userMessageId: string;
			provider: string;
			model: string;
			pendingMemories: ExtractedMemory[];
	  }
	/** `safety` is set when the turn failed before `start` could carry it. */
	| { type: 'error'; error: ChatTurnError; safety?: ChatTurnSafety };

/**
 * Enforces the order every client relies on: `start`, then `token`/`status`, then exactly one `done`
 * or `error`. Only an error may come before `start`.
 */
export function createEventGuard(): (event: ChatTurnEvent) => ChatTurnEvent {
	let phase: 'prestart' | 'streaming' | 'terminal' = 'prestart';
	return (event) => {
		if (phase === 'terminal') {
			throw new Error('Chat turn emitted an event after its terminal event');
		}
		if (event.type === 'start') {
			if (phase !== 'prestart') throw new Error('Chat turn emitted start out of order');
			phase = 'streaming';
		} else if (event.type === 'error') {
			phase = 'terminal';
		} else {
			if (phase !== 'streaming') throw new Error(`Chat turn emitted ${event.type} before start`);
			if (event.type === 'done') phase = 'terminal';
		}
		return event;
	};
}
