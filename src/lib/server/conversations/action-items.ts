import { detectCrisisSignals } from '../../safety/crisis';

const INTENTION = /\b(i(?:'ll| will)|todo|need to|plan to|must|next step)\b/i;
const MAX_ITEMS = 5;

/**
 * The latest things the user said they intend to do, in their own words. None at all when anything they said may be
 * about danger: "I will do it on Friday" is then no next step, even in a sentence of its own.
 */
export function extractActionItems(messages: Array<{ role: string; content: string }>): string[] {
	const own = messages.filter(({ role }) => role === 'user').map(({ content }) => content);
	if (own.some((content) => detectCrisisSignals(content))) return [];
	const sentences = own
		.flatMap((content) => content.split(/(?<=[.!?])\s+/))
		.filter((sentence) => INTENTION.test(sentence))
		.map((sentence) => sentence.trim())
		.filter((sentence) => sentence.length > 4);
	return [...new Set(sentences)].slice(-MAX_ITEMS);
}
