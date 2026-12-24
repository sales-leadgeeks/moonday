import { OpenAICompatibleProvider } from './openai-compatible';

export class GroqProvider extends OpenAICompatibleProvider {
	readonly name = 'groq' as const;
	protected override readonly usesSearchTools = true;
}
