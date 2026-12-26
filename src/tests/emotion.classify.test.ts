import { describe, expect, it, vi } from 'vitest';
import { aiRouter } from '../lib/server/ai/router';
import { classifyEmotion, parseEmotionResponse } from '../lib/server/emotion/classify';

describe('Emotion Parser & Classifier', () => {
	describe('parseEmotionResponse', () => {
		it('should parse clean JSON correctly', () => {
			const jsonStr = `{"primaryEmotion":"calm","moodScore":3,"confidence":0.9,"shouldStoreMemory":false}`;
			const result = parseEmotionResponse(jsonStr);
			expect(result.primaryEmotion).toBe('calm');
			expect(result.moodScore).toBe(3);
			expect(result.confidence).toBe(0.9);
			expect(result.shouldStoreMemory).toBe(false);
		});

		it('should parse markdown JSON code blocks correctly', () => {
			const mdStr = `
Some text before the block.
\`\`\`json
{
  "primaryEmotion": "anxious",
  "moodScore": -2,
  "confidence": 0.85,
  "shouldStoreMemory": true,
  "suggestedMemoryType": "recurring_problem"
}
\`\`\`
Some text after the block.
			`;
			const result = parseEmotionResponse(mdStr);
			expect(result.primaryEmotion).toBe('anxious');
			expect(result.moodScore).toBe(-2);
			expect(result.confidence).toBe(0.85);
			expect(result.shouldStoreMemory).toBe(true);
			expect(result.suggestedMemoryType).toBe('recurring_problem');
		});

		it('reads numbers that are written as text and labels with a capital, as small models write them', () => {
			expect(
				parseEmotionResponse(
					'{"primaryEmotion":"Sad","moodScore":"-3","confidence":"0.8","danger":"Self"}'
				)
			).toMatchObject({ primaryEmotion: 'sad', moodScore: -3, confidence: 0.8, danger: 'self' });
			const unsure = parseEmotionResponse(
				'{"primaryEmotion":"sad","moodScore":-3,"confidence":null}'
			);
			expect(unsure.confidence).toBe(0.5);
		});

		it.each(['{"primaryEmotion":"sad"}', '{"primaryEmotion":"sad","moodScore":null}'])(
			'does not take a missing score for an even mood: %s',
			(answer) => expect(parseEmotionResponse(answer).isGuess).toBe(true)
		);

		it('takes over a worry about safety only when it is one of the known kinds', () => {
			const parse = (danger: unknown) =>
				parseEmotionResponse(JSON.stringify({ primaryEmotion: 'sad', moodScore: -4, danger }))
					.danger;
			expect(parse('self')).toBe('self');
			expect(parse('someone')).toBe('someone');
			for (const other of [null, 'yes', true, ['self'], undefined])
				expect(parse(other)).toBeUndefined();
		});

		it('should normalize invalid emotion labels to neutral', () => {
			const jsonStr = `{"primaryEmotion":"extremely_ecstatic","moodScore":5,"confidence":0.9,"shouldStoreMemory":false}`;
			const result = parseEmotionResponse(jsonStr);
			expect(result.primaryEmotion).toBe('neutral');
		});

		it('should clamp mood scores to range [-5, 5]', () => {
			const jsonStr1 = `{"primaryEmotion":"happy","moodScore":10,"confidence":0.9,"shouldStoreMemory":false}`;
			const jsonStr2 = `{"primaryEmotion":"sad","moodScore":-12,"confidence":0.9,"shouldStoreMemory":false}`;

			const result1 = parseEmotionResponse(jsonStr1);
			const result2 = parseEmotionResponse(jsonStr2);

			expect(result1.moodScore).toBe(5);
			expect(result2.moodScore).toBe(-5);
		});

		it('should handle broken or invalid JSON gracefully with a fallback', () => {
			const brokenStr = `{broken json: "true"`;
			const result = parseEmotionResponse(brokenStr);
			expect(result.primaryEmotion).toBe('neutral');
			expect(result.moodScore).toBe(0);
		});
	});

	it('rounds a decimal score, because the database takes whole numbers', () => {
		const answer = (moodScore: unknown) =>
			parseEmotionResponse(JSON.stringify({ primaryEmotion: 'sad', moodScore, confidence: 0.8 }));
		expect(answer(-2.5).moodScore).toBe(-2);
		expect(answer(-3.7).moodScore).toBe(-4);
		expect(Object.is(answer(-0.2).moodScore, -0) || answer(-0.2).moodScore === 0).toBe(true);
	});

	it('says that nobody has read a message instead of guessing from a word in it', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		vi.spyOn(aiRouter, 'generateChat').mockRejectedValue(new Error('nobody there'));
		// "happy" is in it, and it used to be stored as +3.
		const analysis = await classifyEmotion("I'm not happy, I want to die");
		expect(analysis).toMatchObject({ primaryEmotion: 'neutral', moodScore: 0, isGuess: true });
		expect(parseEmotionResponse('{broken')).toMatchObject({ isGuess: true });
		vi.restoreAllMocks();
	});
});
