const INTENTION = /\b(i(?:'ll| will)|todo|need to|plan to|must|next step)\b/i;
const MAX_ITEMS = 5;

/** The latest things the user said they intend to do, in their own words. */
export function extractActionItems(messages: Array<{ role: string; content: string }>): string[] {
	const sentences = messages
		.filter(({ role }) => role === 'user')
		.flatMap(({ content }) => content.split(/(?<=[.!?])\s+/))
		.filter((sentence) => INTENTION.test(sentence))
		.map((sentence) => sentence.trim())
		.filter((sentence) => sentence.length > 4);
	return [...new Set(sentences)].slice(-MAX_ITEMS);
}
