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
		failure: { code: 'DATABASE_ERROR', message: 'Your characters could not be loaded.' }
	},
	async ({ user }) => json(await listOwnCharacters(user.id))
);

export const POST = userRoute(
	{
		operation: 'characters.create',
		rateLimit: 'write',
		body: characterSchema,
		failure: { code: 'DATABASE_ERROR', message: 'The character could not be saved.' }
	},
	async ({ user, body }) => {
		const character = await createCharacter(user.id, body, CHARACTER_LIMITS.perUser);
		if (!character) {
			throw new ApiError(
				409,
				'TOO_MANY_CHARACTERS',
				`There is room for ${CHARACTER_LIMITS.perUser} characters. Delete one you no longer need.`
			);
		}
		return json(character, { status: 201 });
	}
);

export const PUT = userRoute(
	{
		operation: 'characters.update',
		rateLimit: 'write',
		body: characterSchema.extend({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: 'The character could not be saved.' }
	},
	async ({ user, body: { id, ...input } }) => {
		const character = await updateCharacter(user.id, id, input);
		if (!character) throw notFound('Character');
		return json(character);
	}
);

export const DELETE = userRoute(
	{
		operation: 'characters.delete',
		rateLimit: 'write',
		body: z.object({ id: z.uuid() }),
		failure: { code: 'DATABASE_ERROR', message: 'The character could not be deleted.' }
	},
	async ({ user, body }) => {
		if (!(await deleteCharacter(user.id, body.id))) throw notFound('Character');
		return json({ success: true });
	}
);
