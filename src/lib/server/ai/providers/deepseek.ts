import { OpenAICompatibleProvider } from './openai-compatible';

export class DeepSeekProvider extends OpenAICompatibleProvider {
	readonly name = 'deepseek' as const;

	/** It thinks unless told otherwise, and then pays no attention to a character's temperature. */
	protected override extraFields() {
		return { thinking: { type: 'disabled' } };
	}
}
