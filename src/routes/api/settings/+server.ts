import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { userRoute } from '$lib/server/http';
import {
	getOrCreateProfile,
	getPreferences,
	updatePreferences
} from '$lib/server/db/queries/profiles';
import { userPreferencesSchema } from '$lib/server/settings/schema';

/**
 * Synced check-in preferences (`user_profiles.preferences`). The settings store treats localStorage
 * as a cache of these values.
 *
 * GET   → `{ preferences }`
 * PATCH → merges a partial object and returns `{ preferences }`
 */

export const GET = userRoute(
	{
		operation: 'settings.load',
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.preferencesNotLoaded }
	},
	async ({ user }) => json({ preferences: await getPreferences(user.id) })
);

export const PATCH = userRoute(
	{
		operation: 'settings.save',
		rateLimit: 'write',
		body: userPreferencesSchema.strict(),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.preferencesNotSaved }
	},
	async ({ user, body }) => {
		await getOrCreateProfile(user.id);
		return json({ preferences: await updatePreferences(user.id, body) });
	}
);
