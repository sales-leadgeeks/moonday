/**
 * Calendar days where the user is. The server may run anywhere, so it is told the time zone and never uses
 * its own: "today" ends at the user's midnight.
 */

export function isTimeZone(value: string): boolean {
	try {
		new Intl.DateTimeFormat('en', { timeZone: value });
		return true;
	} catch {
		return false;
	}
}

/** Where this browser is. Some say `Etc/Unknown`, which they do not know themselves. */
export function localTimeZone(): string {
	const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
	return timeZone && isTimeZone(timeZone) ? timeZone : 'UTC';
}

/** Making one takes much longer than using it, and some pages ask for thousands of days. Swedish dates are ISO dates. */
function remembered(
	options: Intl.DateTimeFormatOptions
): (timeZone: string) => Intl.DateTimeFormat {
	const formats = new Map<string, Intl.DateTimeFormat>();
	return (timeZone) => {
		let format = formats.get(timeZone);
		if (!format) {
			format = new Intl.DateTimeFormat('sv-SE', { timeZone, ...options });
			formats.set(timeZone, format);
		}
		return format;
	};
}
const dayFormat = remembered({ dateStyle: 'short' });
const momentFormat = remembered({ dateStyle: 'short', timeStyle: 'medium' });

/** The calendar day of a moment in a time zone, as `YYYY-MM-DD`. */
export function dayIn(timeZone: string, moment: Date = new Date()): string {
	return dayFormat(timeZone).format(moment);
}

/** Another day, counted in calendar days. */
export function addDays(day: string, days: number): string {
	const date = new Date(`${day}T00:00:00Z`);
	date.setUTCDate(date.getUTCDate() + days);
	return date.toISOString().slice(0, 10);
}

/** How far the clocks of a time zone are ahead of UTC at a moment, in milliseconds. */
function offsetAt(moment: number, timeZone: string): number {
	const local = momentFormat(timeZone).format(moment);
	return Date.parse(`${local.replace(' ', 'T')}Z`) - Math.floor(moment / 1000) * 1000;
}

/** The moment a calendar day begins in a time zone. */
export function startOfDay(day: string, timeZone: string): Date {
	const utcMidnight = Date.parse(`${day}T00:00:00Z`);
	// The offset may change between the guess and midnight itself, so it is looked up twice.
	const guess = utcMidnight - offsetAt(utcMidnight, timeZone);
	let start = utcMidnight - offsetAt(guess, timeZone);
	// Where clocks go forward at midnight, the day begins a little later.
	while (dayIn(timeZone, new Date(start)) < day) start += 15 * 60 * 1000;
	return new Date(start);
}
