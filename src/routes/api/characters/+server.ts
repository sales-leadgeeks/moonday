import { say } from '$lib/server/messages';
import { isDeepStrictEqual } from 'node:util';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { CHARACTER_LIMITS } from '$lib/characters/types';
import { characterSchema } from '$lib/server/characters/schema';
import {
	createCharacter,
	deleteCharacter,
	listOwnCharacters,
	updateCharacter
} from '$lib/server/db/queries/characters';
import { ApiError, notFound, userRoute } from '$lib/server/http';

/** The user's own characters. The built-in ones are part of the application. */
export const GET = userRoute(
	{
		operation: 'characters.list',
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.charactersNotLoaded }
	},
	async ({ user }) => json(await listOwnCharacters(user.id))
);

export const POST = userRoute(
	{
		operation: 'characters.create',
		rateLimit: 'write',
		body: characterSchema,
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.characterNotSaved }
	},
	async ({ user, body }) => {
		const character = await createCharacter(user.id, body, CHARACTER_LIMITS.perUser);
		if (!character) {
			throw new ApiError(
				409,
				'TOO_MANY_CHARACTERS',
				say.refusals.tooManyCharacters(CHARACTER_LIMITS.perUser)
			);
		}
		return json(character, { status: 201 });
	}
);

export const PUT = userRoute(
	{
		operation: 'characters.update',
		rateLimit: 'write',
		body: characterSchema.extend({ id: z.uuid(), insteadOf: characterSchema.optional() }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.characterNotSaved }
	},
	async ({ user, body: { id, insteadOf, ...input } }) => {
		const character = await updateCharacter(user.id, id, input, (before) => {
			const { data: now } = characterSchema.safeParse(before);
			if (insteadOf && now && !isDeepStrictEqual(now, insteadOf)) {
				throw new ApiError(409, 'CHARACTER_CHANGED', say.refusals.characterChanged);
			}
		});
		if (!character) throw notFound('character');
		return json(character);
	}
);

export const DELETE = userRoute(
	{
		operation: 'characters.delete',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: () => say.refusals.characterNotDeleted }
	},
	async ({ user, body }) => {
		if (!(await deleteCharacter(user.id, body.id))) throw notFound('character');
		return json({ success: true });
	}
);
