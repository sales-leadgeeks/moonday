import { browser } from '$app/environment';
import { dayIn, localTimeZone } from './day';

/** The day it is where the user is. A page may stay open overnight, and then yesterday is not today any more. */
class Today {
	private known = $state(dayIn(localTimeZone()));

	constructor() {
		if (!browser) return;
		const look = () => (this.known = dayIn(localTimeZone()));
		setInterval(look, 60_000);
		document.addEventListener('visibilitychange', look);
	}

	/** `YYYY-MM-DD`. A server runs for months, and never keeps one. */
	get day(): string {
		return browser ? this.known : dayIn(localTimeZone());
	}
}

export const today = new Today();
