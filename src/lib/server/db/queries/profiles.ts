import { eq } from 'drizzle-orm';
import { db } from '../client';
import { userProfiles, users } from '../schema';
import { sanitizePreferences, type UserPreferences } from '../../../settings/preferences';

/**
 * The user's profile, created empty on first use. It says nothing about the person until they do:
 * whatever it holds is given to the model as fact.
 */
export async function getOrCreateProfile(userId: string) {
	const find = () => db.select().from(userProfiles).where(eq(userProfiles.id, userId)).limit(1);

	const [existing] = await find();
	if (existing) return existing;
	await db
		.insert(userProfiles)
		.values({ id: userId, name: '' })
		.onConflictDoNothing({ target: userProfiles.id });
	const [created] = await find();
	return created;
}

export interface ProfileInput {
	name: string;
	bio?: string;
	occupation?: string;
	communicationStyle: Record<string, unknown>;
}

/** Saves the profile form; the display name follows the profile name. */
export async function saveProfile(userId: string, input: ProfileInput): Promise<void> {
	await db.transaction(async (tx) => {
		await tx
			.update(users)
			.set({ displayName: input.name, updatedAt: new Date() })
			.where(eq(users.id, userId));
		await tx
			.insert(userProfiles)
			.values({ id: userId, ...input })
			.onConflictDoUpdate({ target: userProfiles.id, set: input });
	});
}

/** The stored synced preferences; unknown keys and invalid values are dropped. */
export async function getPreferences(userId: string): Promise<UserPreferences> {
	const [row] = await db
		.select({ preferences: userProfiles.preferences })
		.from(userProfiles)
		.where(eq(userProfiles.id, userId))
		.limit(1);
	return sanitizePreferences(row?.preferences ?? {});
}

/**
 * Merges an already-validated partial object into the stored preferences in a
 * single transaction (read, merge in TS, one update). Returns the merged object,
 * or `null` when the profile does not exist.
 */
export async function updatePreferences(
	userId: string,
	patch: UserPreferences
): Promise<UserPreferences | null> {
	return db.transaction(async (tx) => {
		const [row] = await tx
			.select({ preferences: userProfiles.preferences })
			.from(userProfiles)
			.where(eq(userProfiles.id, userId))
			.for('update')
			.limit(1);
		if (!row) return null;

		const merged = sanitizePreferences({ ...sanitizePreferences(row.preferences), ...patch });
		await tx.update(userProfiles).set({ preferences: merged }).where(eq(userProfiles.id, userId));
		return merged;
	});
}

/** Resets the stored preferences to `{}`. */
export async function resetPreferences(userId: string): Promise<void> {
	await db.update(userProfiles).set({ preferences: {} }).where(eq(userProfiles.id, userId));
}
