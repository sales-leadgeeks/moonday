import type { GenerateChatOptions } from '../types';
import { OpenAICompatibleProvider } from './openai-compatible';

export class GroqProvider extends OpenAICompatibleProvider {
	readonly name = 'groq' as const;
	protected override readonly usesSearchTools = true;

	/** Somebody is waiting for a word, not for a proof. Only the `gpt-oss` models know this field. */
	protected override extraFields(_: GenerateChatOptions, model: string) {
		return model.includes('gpt-oss') ? { reasoning_effort: 'low' } : {};
	}
}
