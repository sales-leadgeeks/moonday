import { json } from '@sveltejs/kit';
import { userRoute } from '$lib/server/http';
import {
	getOrCreateProfile,
	getPreferences,
	resetPreferences,
	updatePreferences
} from '$lib/server/db/queries/profiles';
import { userPreferencesSchema } from '$lib/settings/preferences';

/**
 * Synced check-in preferences (`user_profiles.preferences`). The settings store treats localStorage
 * as a cache of these values.
 *
 * GET    → `{ preferences }`
 * PATCH  → merges a partial object and returns `{ preferences }`
 * DELETE → resets to `{}`, 204
 */

export const GET = userRoute(
	{
		operation: 'settings.load',
		failure: { code: 'DATABASE_ERROR', message: 'Your preferences could not be loaded.' }
	},
	async ({ user }) => json({ preferences: await getPreferences(user.id) })
);

export const PATCH = userRoute(
	{
		operation: 'settings.save',
		rateLimit: 'write',
		body: userPreferencesSchema.strict(),
		failure: { code: 'DATABASE_ERROR', message: 'Your preferences could not be saved.' }
	},
	async ({ user, body }) => {
		await getOrCreateProfile(user.id);
		return json({ preferences: await updatePreferences(user.id, body) });
	}
);

export const DELETE = userRoute(
	{
		operation: 'settings.reset',
		rateLimit: 'write',
		failure: { code: 'DATABASE_ERROR', message: 'Your preferences could not be reset.' }
	},
	async ({ user }) => {
		await resetPreferences(user.id);
		return new Response(null, { status: 204 });
	}
);
