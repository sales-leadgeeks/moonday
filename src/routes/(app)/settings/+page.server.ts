import { PROFILE_LIMITS } from '$lib/settings/profile';
import { say } from '$lib/server/messages';
import { currentUser } from '$lib/server/auth/current-user';
import { getOrCreateProfile, saveProfile } from '$lib/server/db/queries/profiles';
import { logError } from '$lib/server/logging';
import { z } from 'zod';
import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const user = await currentUser(event);
	return { profile: await getOrCreateProfile(user.id) };
};

const profileSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, { error: () => say.refusals.nameEmpty })
		.max(PROFILE_LIMITS.name, { error: () => say.refusals.nameTooLong }),
	bio: z
		.string()
		.trim()
		.max(PROFILE_LIMITS.bio, { error: () => say.refusals.bioTooLong })
		.optional(),
	occupation: z
		.string()
		.trim()
		.max(PROFILE_LIMITS.occupation, { error: () => say.refusals.occupationTooLong })
		.optional(),
	communicationStyle: z
		.string()
		.max(5000)
		.refine(
			(val) => {
				try {
					const parsed = JSON.parse(val);
					return typeof parsed === 'object' && parsed !== null;
				} catch {
					return false;
				}
			},
			{
				message: 'Communication Style must be a valid JSON object'
			}
		)
});

export const actions: Actions = {
	default: async (event) => {
		const formData = await event.request.formData();
		const name = formData.get('name')?.toString() || '';
		const bio = formData.get('bio')?.toString() || '';
		const occupation = formData.get('occupation')?.toString() || '';
		const communicationStyle = formData.get('communicationStyle')?.toString() || '';

		const result = profileSchema.safeParse({
			name,
			bio,
			occupation,
			communicationStyle
		});

		if (!result.success) {
			const error = result.error.flatten().fieldErrors;
			return fail(400, {
				error,
				values: {
					name,
					bio,
					occupation,
					communicationStyle
				}
			});
		}

		try {
			const user = await currentUser(event);
			await saveProfile(user.id, {
				...result.data,
				communicationStyle: JSON.parse(result.data.communicationStyle)
			});

			return { success: true };
		} catch (err: unknown) {
			logError('settings.profile_save_failed', err, { route: '/settings', operation: 'save' });
			return fail(500, {
				error: { _form: say.refusals.profileNotSaved },
				values: {
					name,
					bio,
					occupation,
					communicationStyle
				}
			});
		}
	}
};
