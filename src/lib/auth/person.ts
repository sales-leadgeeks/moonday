import { browser } from '$app/environment';

/** Whose data this browser last showed. An ID, never a name. */
export const ACCOUNT_KEY = 'moonday_account';

const whoIsHere = () => {
	try {
		return localStorage.getItem(ACCOUNT_KEY);
	} catch {
		return null;
	}
};

const openedBy = browser ? whoIsHere() : null;

/**
 * Whether the browser still belongs to whoever opened this page. After signing out, here or in another tab, a
 * page lives on for a moment, and an answer that arrives then must not be written down for the next person.
 */
export const isStillTheSamePerson = (): boolean => whoIsHere() === openedBy;
