import { and, asc, eq, isNull } from 'drizzle-orm';
import { BUILTIN_CHARACTERS, builtinCharacter, type BuiltinKey } from '../../characters/builtin';
import type { MoondayDatabase } from '../db/connect';
import { characterProfiles } from '../db/schema';

/**
 * The row a conversation with a built-in character points to, made when it is first needed. Its content
 * comes from `characters/builtin.ts`; the row only repeats it for somebody who looks into the database.
 *
 * Takes the connection, so that the seed script can use it without opening the application's own.
 */
export async function ensureBuiltinRow(db: MoondayDatabase, key: BuiltinKey): Promise<string> {
	const [existing] = await db
		.select({ id: characterProfiles.id })
		.from(characterProfiles)
		.where(and(isNull(characterProfiles.userId), eq(characterProfiles.tone, key)))
		.orderBy(asc(characterProfiles.createdAt), asc(characterProfiles.id))
		.limit(1);
	if (existing) return existing.id;
	const { name, description, traits, guide, examples, temperature } = builtinCharacter(key)!;
	const [created] = await db
		.insert(characterProfiles)
		.values({
			name,
			description,
			tone: key,
			traits: { ...traits },
			exampleDialogues: [...examples],
			temperature,
			systemPrompt: guide,
			isDefault: key === BUILTIN_CHARACTERS[0].key
		})
		.returning({ id: characterProfiles.id });
	return created.id;
}
