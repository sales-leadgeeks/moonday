import { getRuntimeVariable } from '../config/runtime';

/**
 * Whether browsers reach MOONDAY over https. Taken from the configured origin, because behind the
 * production adapter the request itself does not know.
 */
export function isHttps(): boolean {
	return /^https:/i.test(getRuntimeVariable('ORIGIN') ?? '');
}
