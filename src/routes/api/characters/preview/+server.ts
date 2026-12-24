import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { aiRouter } from '$lib/server/ai/router';
import { characterSchema } from '$lib/server/characters/schema';
import { evaluateTurnSafety, withSafetyGuidance } from '$lib/server/chat/safety';
import { userRoute } from '$lib/server/http';
import { buildSystemPrompt } from '$lib/server/prompts';

/**
 * How a character would answer one message, before it is saved. The same prompt as in a conversation, with
 * the same boundaries, but without the user's profile and memories, and nothing is stored.
 */
export const POST = userRoute(
	{
		operation: 'characters.preview',
		rateLimit: 'chat',
		body: characterSchema.extend({
			message: z.string().trim().min(1, 'Write something to answer').max(500)
		}),
		failure: { code: 'PREVIEW_UNAVAILABLE', message: 'No answer came. Please try again.' }
	},
	async ({ body: { message, guide, look, ...style }, event }) => {
		const character = {
			...style,
			id: 'preview',
			tone: look,
			exampleDialogues: null,
			temperature: 0.7,
			systemPrompt: guide,
			isCustom: true
		};
		const system = buildSystemPrompt(character, '', undefined, '', message);
		const { content } = await aiRouter.generateChat('daily_chat', {
			messages: [
				{ role: 'system', content: withSafetyGuidance(system, evaluateTurnSafety(message)) },
				{ role: 'user', content: message }
			],
			temperature: character.temperature,
			signal: event.request.signal
		});
		return json({ reply: content });
	}
);
