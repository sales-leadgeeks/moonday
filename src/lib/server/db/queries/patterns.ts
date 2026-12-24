import { and, desc, eq } from 'drizzle-orm';
import { db } from '../client';
import { dismissedPatterns } from '../schema';

export async function listDismissedPatterns(userId: string) {
	return db
		.select()
		.from(dismissedPatterns)
		.where(eq(dismissedPatterns.userId, userId))
		.orderBy(desc(dismissedPatterns.createdAt));
}

/** Notes that the user does not recognize themselves in a pattern. Saying it twice changes nothing. */
export async function dismissPattern(userId: string, pattern: string) {
	// The name is encrypted, so the database cannot tell that it is there already.
	const known = (await listDismissedPatterns(userId)).find((row) => row.pattern === pattern);
	if (known) return known;
	const [dismissed] = await db.insert(dismissedPatterns).values({ userId, pattern }).returning();
	return dismissed;
}

/** Takes that back. */
export async function restorePattern(userId: string, id: string): Promise<boolean> {
	const restored = await db
		.delete(dismissedPatterns)
		.where(and(eq(dismissedPatterns.id, id), eq(dismissedPatterns.userId, userId)))
		.returning({ id: dismissedPatterns.id });
	return restored.length > 0;
}
