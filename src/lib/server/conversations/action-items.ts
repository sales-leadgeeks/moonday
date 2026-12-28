import { beginningAndEnd } from '../../safety/card';
import { anyIsAboutDanger } from '../chat/safety';

const INTENTION =
	/\b(?:i(?:'ll| will)|todo|need to|plan to|must|next step|(?:aku|saya|gue|gw) (?:akan|bakal|harus|perlu|berencana|mau (?:coba |mulai )?\w+ .*(?:besok|nanti|lusa|minggu (?:ini|depan)|bulan (?:ini|depan)))|langkah berikutnya|rencananya)\b/i;
const MAX_ITEMS = 5;
/** Older intentions are no next steps any more. */
const MESSAGES_LOOKED_AT = 100;

/**
 * The latest things the user said they intend to do, in their own words. None at all when anything they said may be
 * about danger: "I will do it on Friday" is then no next step, even in a sentence of its own.
 */
export async function extractActionItems(
	messages: Array<{ id?: string; role: string; content: string }>
): Promise<string[]> {
	const own = messages.filter(({ role }) => role === 'user').slice(-MESSAGES_LOOKED_AT);
	if (await anyIsAboutDanger(own)) return [];
	const sentences = own
		// A message from a backup may be of any length.
		.flatMap(({ content }) => beginningAndEnd(content).split(/(?<=[.!?])\s+/))
		.filter((sentence) => INTENTION.test(sentence))
		.map((sentence) => sentence.trim())
		.filter((sentence) => sentence.length > 4);
	return [...new Set(sentences)].slice(-MAX_ITEMS);
}
