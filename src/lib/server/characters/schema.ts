import { say } from '$lib/server/messages';
import { z } from 'zod';
import { BUILTIN_KEYS } from '../../characters/builtin';
import { CHARACTER_LIMITS, TRAITS, type Trait } from '../../characters/types';

const trait = z.number().int().min(1).max(10);
const { name, description, guide } = CHARACTER_LIMITS;

/** What a user may decide about a character of their own. */
export const characterSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, { error: () => say.refusals.characterNeedsName })
		.max(name, { error: () => say.refusals.nameTooLong }),
	description: z
		.string()
		.trim()
		.max(description, { error: () => say.refusals.descriptionTooLong }),
	look: z.enum(BUILTIN_KEYS),
	traits: z.object(
		Object.fromEntries(TRAITS.map((key) => [key, trait])) as Record<Trait, typeof trait>
	),
	guide: z
		.string()
		.trim()
		.max(guide, { error: () => say.refusals.guideTooLong })
});
export type CharacterInput = z.infer<typeof characterSchema>;
