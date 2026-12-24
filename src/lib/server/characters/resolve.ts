import { builtinCharacter, DEFAULT_CHARACTER_KEY, type BuiltinKey } from '../../characters/builtin';
import type { CharacterProfile } from '../prompts';
import { db } from '../db/client';
import { getCharacter } from '../db/queries/characters';
import { ensureBuiltinRow } from './rows';

/** A character as a conversation uses it. `id` is the row a conversation points to. */
export type ResolvedCharacter = CharacterProfile & {
	id: string;
	/** What the browser calls it: the key of a built-in one, the ID of the user's own. */
	key: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function builtin(key: BuiltinKey): Promise<ResolvedCharacter> {
	const { name, description, traits, guide, examples, temperature } = builtinCharacter(key)!;
	return {
		id: await ensureBuiltinRow(db, key),
		key,
		name,
		description,
		tone: key,
		traits: { ...traits },
		exampleDialogues: [...examples],
		temperature,
		systemPrompt: guide,
		isCustom: false
	};
}

/**
 * The character a client asked for, by the key of a built-in one or by ID. The user's own characters are
 * theirs alone: an ID that belongs to somebody else is treated like one that does not exist, and then the
 * default character answers, because a missing character is no reason for no reply.
 */
export async function resolveCharacter(
	userId: string,
	reference?: string | null
): Promise<ResolvedCharacter> {
	if (reference && UUID.test(reference)) {
		const row = await getCharacter(userId, reference);
		if (row?.userId) {
			return {
				id: row.id,
				key: row.id,
				name: row.name,
				description: row.description,
				tone: row.tone,
				traits: row.traits,
				exampleDialogues: null,
				temperature: row.temperature,
				systemPrompt: row.systemPrompt,
				isCustom: true
			};
		}
		return builtin(builtinCharacter(row?.tone)?.key ?? DEFAULT_CHARACTER_KEY);
	}
	return builtin(builtinCharacter(reference)?.key ?? DEFAULT_CHARACTER_KEY);
}

/** What the browser calls the character of a conversation. */
export function characterKey(row: { id: string; userId: string | null; tone: string | null }) {
	return row.userId ? row.id : (builtinCharacter(row.tone)?.key ?? DEFAULT_CHARACTER_KEY);
}
