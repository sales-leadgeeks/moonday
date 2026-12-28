import { PROFILE_LIMITS } from '$lib/settings/profile';
import { formatList } from '$lib/i18n/format';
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

const FIELDS = ['name', 'bio', 'occupation', 'communicationStyle'] as const;
const editSchema = z.object({
	changed: z.array(z.enum(FIELDS)),
	before: z.object({
		name: z.string().nullish(),
		bio: z.string().nullish(),
		occupation: z.string().nullish(),
		communicationStyle: z.record(z.string(), z.unknown()).nullish()
	})
});
/** What the form began with. A page from before an update does not say it. */
function readEdit(sent: FormDataEntryValue | null) {
	try {
		return editSchema.parse(JSON.parse(String(sent)));
	} catch {
		return undefined;
	}
}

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
			const input = {
				...result.data,
				communicationStyle: JSON.parse(result.data.communicationStyle)
			};
			const elsewhere = await saveProfile(user.id, input, readEdit(formData.get('edit')));
			if (elsewhere) {
				const there = (['name', 'occupation', 'bio'] as const)
					.filter((field) => field in elsewhere)
					.map((field) => `“${elsewhere[field] ?? ''}”`);
				return fail(409, {
					error: { _form: say.refusals.profileChanged(formatList(there, 'and')) },
					elsewhere,
					values: { name, bio, occupation, communicationStyle }
				});
			}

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
