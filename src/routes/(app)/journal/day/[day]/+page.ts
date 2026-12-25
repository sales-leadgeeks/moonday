import { journalTexts } from '$lib/i18n/journal-page';
import { error } from '@sveltejs/kit';
import { dayIn, localTimeZone } from '$lib/time/day';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params: { day } }) => {
	const isDay = /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(`${day}T00:00:00Z`));
	if (!isDay || new Date(`${day}T00:00:00Z`).toISOString().slice(0, 10) !== day) {
		error(404, journalTexts.journal.noSuchDay);
	}
	// The server may be a day ahead or behind, so only the browser decides what the future is.
	const isFuture = typeof document !== 'undefined' && day > dayIn(localTimeZone());
	if (isFuture) error(404, journalTexts.journal.notYet);
	return { day };
};
