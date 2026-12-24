import { z } from 'zod';
import { isTimeZone } from '../../time/day';

/** Where the user is, as an IANA name. Without one, the server's own zone has to do. */
export const timeZoneSchema = z
	.string()
	.max(64)
	.refine(isTimeZone, 'Unknown time zone')
	.default(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
