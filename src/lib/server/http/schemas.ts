import { z } from 'zod';
import { isTimeZone, localTimeZone } from '../../time/day';

/**
 * Where the user is, as an IANA name. Without one, the server's own zone has to do. Also with one that only the browser knows,
 * because its list is newer: a day that begins a few hours off is better than no answer at all.
 */
export const timeZoneSchema = z
	.string()
	.max(64)
	.optional()
	.transform((zone) => (zone && isTimeZone(zone) ? zone : localTimeZone()));

/** A day somebody can have lived. Other years are slips of the keyboard, and not every calendar function copes with them. */
export const monthSchema = z.string().regex(/^(?:19|20|21)\d{2}-(?:0[1-9]|1[0-2])$/);
export const dayIsPlausible = (day: string) => day >= '1900-01-01' && day <= '2199-12-31';
/** A moment as text. The database refuses some of what JavaScript takes for a date. */
export const momentSchema = z.iso
	.datetime({ offset: true })
	.refine(dayIsPlausible)
	.transform((moment) => new Date(moment));
