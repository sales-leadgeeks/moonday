import { describe, expect, it } from 'vitest';
import { assertMediaSupported, chatRequestSchema, providerFor } from '../lib/server/chat/request';
import { loadConfig } from '../lib/server/config';

const KEYS = { GROQ_API_KEY: 'a', ANTHROPIC_API_KEY: 'b', KIWI_API_KEY: 'c' };
const online = loadConfig(KEYS);
const local = loadConfig({ ...KEYS, DEFAULT_AI_PROVIDER: 'ollama', OLLAMA_MODEL: 'moon-local' });
const image = { name: 'a.png', mediaType: 'image/png', dataUrl: 'data:image/png;base64,aGk=' };
const request = (fields: object) => chatRequestSchema.parse({ message: 'Look', ...fields });

describe('who gets a message', () => {
	it('is the local model where that is the usual one, photos included', () => {
		expect(providerFor(request({}), local)).toBe('ollama');
		expect(providerFor(request({ images: [image] }), local)).toBe('ollama');
		expect(() => assertMediaSupported(request({ images: [image] }), local)).not.toThrow();
	});

	it('is never a service that nobody chose, where words usually stay here', () => {
		const photoForGroq = request({ images: [image], provider: 'groq' });
		expect(() => assertMediaSupported(photoForGroq, local)).toThrow('Choose one that can');
		expect(() =>
			assertMediaSupported(request({ images: [image], provider: 'claude' }), local)
		).not.toThrow();
	});

	it('is one that can see, where the services share the work', () => {
		expect(providerFor(request({ images: [image], provider: 'groq' }), online)).toBe('claude');
		expect(() =>
			assertMediaSupported(request({ images: [image], provider: 'groq' }), online)
		).not.toThrow();
		expect(providerFor(request({}), online)).toBeUndefined();
	});

	it('is Kiwi for a photo when only that one can see, whoever is the default', () => {
		for (const keys of [{ KIWI_API_KEY: 'c' }, { KIWI_API_KEY: 'c', GROQ_API_KEY: 'a' }]) {
			const config = loadConfig({ ...keys, DEFAULT_AI_PROVIDER: 'groq' });
			for (const provider of [undefined, 'groq']) {
				const photo = request({ images: [image], provider });
				expect(providerFor(photo, config)).toBe('kiwi');
				expect(() => assertMediaSupported(photo, config)).not.toThrow();
			}
		}
		const without = loadConfig({ GROQ_API_KEY: 'a' });
		expect(() => assertMediaSupported(request({ images: [image] }), without)).toThrow('Kiwi');
	});
});
