import { paletteTexts } from '$lib/i18n/palette-page';
import { resolve } from '$app/paths';
import { emotionDisplay, isEmotionLabel } from '$lib/emotion/palette';
import { formatDate, t } from '$lib/i18n';
import { dayIn, localTimeZone } from '$lib/time/day';
import type { SearchHit } from '$lib/types/search';

/** Where a hit is shown in its place. */
export function hrefOf({ kind, id, at, conversationId }: SearchHit): string {
	switch (kind) {
		case 'conversation':
			return resolve(`/chat?conversation=${id}`);
		case 'message':
			return resolve(`/chat?conversation=${conversationId}&message=${id}`);
		case 'memory':
			return resolve(`/memories?focus=${id}`);
		case 'entry':
			return resolve(`/journal/day/${at}?focus=${id}`);
		case 'checkIn':
			return resolve(`/journal/day/${dayIn(localTimeZone(), new Date(at))}?focus=${id}`);
	}
}

/** What it is, what it is called and when it was: "You · An evening at home · 24 Dec 2026". */
export function whereabouts({ kind, title, at, role }: SearchHit): string {
	const what = {
		conversation: t.common.conversation,
		message: role === 'assistant' ? 'MOONDAY' : t.common.you,
		memory: paletteTexts.palette.memory,
		entry: paletteTexts.palette.entry,
		checkIn: paletteTexts.palette.checkIn
	}[kind];
	// The day of an entry has no time, and must not slip into the day before.
	const day = formatDate(kind === 'entry' ? `${at}T00:00:00` : at);
	const name = kind === 'checkIn' && isEmotionLabel(title) ? emotionDisplay(title) : title;
	return [what, name, day].filter(Boolean).join(' · ');
}

/** The excerpt cut into what was looked for and what was not. */
export function segments({ excerpt, marks }: Pick<SearchHit, 'excerpt' | 'marks'>) {
	const parts: Array<{ text: string; isMatch: boolean }> = [];
	let position = 0;
	for (const [start, end] of marks) {
		if (start > position) parts.push({ text: excerpt.slice(position, start), isMatch: false });
		parts.push({ text: excerpt.slice(start, end), isMatch: true });
		position = end;
	}
	if (position < excerpt.length) parts.push({ text: excerpt.slice(position), isMatch: false });
	return parts;
}
