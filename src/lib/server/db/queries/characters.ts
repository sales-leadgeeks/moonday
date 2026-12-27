import { and, asc, count, eq, isNull, or } from 'drizzle-orm';
import { builtinCharacter } from '../../../characters/builtin';
import type { Character } from '../../../characters/types';
import type { CharacterInput } from '../../characters/schema';
import { db } from '../client';
import { characterProfiles } from '../schema';

type Row = typeof characterProfiles.$inferSelect;

const owned = (userId: string, id: string) =>
	and(eq(characterProfiles.id, id), eq(characterProfiles.userId, userId));

/** The columns a user's own character is kept in. The face it borrows is in `tone`. */
const toColumns = ({ name, description, look, traits, guide }: CharacterInput) => ({
	name,
	description,
	tone: look,
	traits,
	systemPrompt: guide
});

/** A user's own character the way the browser handles all of them. */
export const toCharacter = (row: Row): Character => ({
	id: row.id,
	isCustom: true,
	name: row.name,
	description: row.description ?? '',
	look: builtinCharacter(row.tone)?.key ?? 'friendly',
	traits: row.traits as Character['traits'],
	guide: row.systemPrompt
});

/** A built-in character, or one of the user's own. */
export async function getCharacter(userId: string, id: string): Promise<Row | null> {
	const [row] = await db
		.select()
		.from(characterProfiles)
		.where(
			and(
				eq(characterProfiles.id, id),
				or(isNull(characterProfiles.userId), eq(characterProfiles.userId, userId))
			)
		)
		.limit(1);
	return row ?? null;
}

/** The user's own characters, the oldest first. */
export async function listOwnCharacters(userId: string): Promise<Character[]> {
	const rows = await db
		.select()
		.from(characterProfiles)
		.where(eq(characterProfiles.userId, userId))
		.orderBy(asc(characterProfiles.createdAt), asc(characterProfiles.id));
	return rows.map(toCharacter);
}

/** Returns `null` when the user has as many as they can have. */
export async function createCharacter(
	userId: string,
	input: CharacterInput,
	limit: number
): Promise<Character | null> {
	const [{ own }] = await db
		.select({ own: count() })
		.from(characterProfiles)
		.where(eq(characterProfiles.userId, userId));
	if (own >= limit) return null;
	const [row] = await db
		.insert(characterProfiles)
		.values({ ...toColumns(input), userId })
		.returning();
	return toCharacter(row);
}

/** `check` sees what stands there now, and throws when that is not to be replaced. */
export async function updateCharacter(
	userId: string,
	id: string,
	input: CharacterInput,
	check: (before: Character) => void
): Promise<Character | null> {
	return db.transaction(async (tx) => {
		const [before] = await tx
			.select()
			.from(characterProfiles)
			.where(owned(userId, id))
			.for('update');
		if (!before) return null;
		check(toCharacter(before));
		const [row] = await tx
			.update(characterProfiles)
			.set({ ...toColumns(input), updatedAt: new Date() })
			.where(owned(userId, id))
			.returning();
		return toCharacter(row);
	});
}

/** Conversations it took part in stay and go on with the default character. */
export async function deleteCharacter(userId: string, id: string): Promise<boolean> {
	const deleted = await db
		.delete(characterProfiles)
		.where(owned(userId, id))
		.returning({ id: characterProfiles.id });
	return deleted.length > 0;
}
