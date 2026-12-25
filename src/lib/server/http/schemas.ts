import { z } from 'zod';
import { isTimeZone } from '../../time/day';

/** Where the user is, as an IANA name. Without one, the server's own zone has to do. */
export const timeZoneSchema = z
	.string()
	.max(64)
	.refine(isTimeZone, 'Unknown time zone')
	.default(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');

/** A day somebody can have lived. Other years are slips of the keyboard, and not every calendar function copes with them. */
export const dayIsPlausible = (day: string) => day >= '1900-01-01' && day <= '2199-12-31';
