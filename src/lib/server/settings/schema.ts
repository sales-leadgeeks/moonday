import { z } from 'zod';
import {
	parsePreference,
	type SyncedPreferenceKey,
	type SyncedPreferences
} from '../../settings/preferences';

/** A preference as the API takes it: the same check as in the browser, so the two can never disagree. */
const preference = <Key extends SyncedPreferenceKey>(key: Key, problem: string) =>
	z.unknown().transform((value, context): SyncedPreferences[Key] => {
		const parsed = parsePreference[key](value);
		if (parsed !== undefined) return parsed as SyncedPreferences[Key];
		context.addIssue({ code: 'custom', message: problem });
		return z.NEVER;
	});

export const userPreferencesSchema = z
	.object({
		proactiveCheckInsEnabled: preference('proactiveCheckInsEnabled', 'Expected true or false'),
		proactiveCheckInFrequency: preference(
			'proactiveCheckInFrequency',
			'Expected daily or weekdays'
		),
		proactiveCheckInTime: preference(
			'proactiveCheckInTime',
			'Expected morning, afternoon or evening'
		),
		localEmergencyNumber: preference(
			'localEmergencyNumber',
			'Emergency number must contain at least one digit'
		),
		onboardingCompleted: preference('onboardingCompleted', 'Expected true or false')
	})
	.partial();
