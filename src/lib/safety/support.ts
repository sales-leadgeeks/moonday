import type { SupportCategory, SupportLanguage } from './copy';
import { detectCrisisSignals } from './crisis';

/** After this the card is gone. Meeting it again while reading old conversations would only hurt. */
const SHOWN_FOR_MS = 24 * 60 * 60 * 1000;

export type Support = { category: SupportCategory; language: SupportLanguage };

/**
 * The support card that belongs to something the user wrote, if any. Worked out from the words themselves,
 * so it needs no server, no AI service and no network. An explicit language preference wins.
 */
export function supportFor(
	text: string | null | undefined,
	writtenAt: string | Date,
	preferredLanguage: 'auto' | SupportLanguage = 'auto',
	now = Date.now()
): Support | null {
	if (!text || now - new Date(writtenAt).getTime() > SHOWN_FOR_MS) return null;
	const signal = detectCrisisSignals(text);
	if (!signal) return null;
	return {
		category: signal.category,
		language: preferredLanguage === 'auto' ? signal.language : preferredLanguage
	};
}
