import { guessLanguage, type KnownLanguage } from '$lib/text/language';

/** One request to the local voice service, and about as long as a browser reads without getting stuck. */
const LONGEST_PIECE = 280;

/** What is said of a reply: the words, without what is only there for the eye. */
export function speakable(text: string): string {
	return text
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/https?:\/\/\S+/g, ' ')
		.replace(/^[ \t]*(?:[-*+]|\d+\.|#{1,6}|>)[ \t]+/gm, '')
		.replace(/[*#_`~]/g, '')
		.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '')
		.replace(/\r\n?/g, '\n')
		.replace(/[ \t]+/g, ' ')
		.replace(/[ \t]*\n[ \t]*/g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

/** Cut between sentences where possible, else between words. */
export function intoPieces(text: string): string[] {
	const pieces: string[] = [];
	let current = '';
	const add = (part: string) => {
		if (current && current.length + part.length + 1 > LONGEST_PIECE) {
			pieces.push(current);
			current = '';
		}
		current = current ? `${current} ${part}` : part;
	};
	for (const paragraph of text.split(/\n{2,}/)) {
		for (const sentence of paragraph.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [paragraph]) {
			const part = sentence.trim();
			if (!part) continue;
			if (part.length <= LONGEST_PIECE) add(part);
			else part.split(/\s+/).forEach(add);
		}
	}
	if (current) pieces.push(current);
	return pieces;
}

/** The language a voice needs for a text. The user's choice for replies wins over a guess. */
export function spokenLanguage(
	text: string,
	chosen: 'auto' | KnownLanguage,
	fallback: KnownLanguage
): 'en-US' | 'id-ID' {
	const language = guessLanguage(text) ?? (chosen === 'auto' ? fallback : chosen);
	return language === 'id' ? 'id-ID' : 'en-US';
}
