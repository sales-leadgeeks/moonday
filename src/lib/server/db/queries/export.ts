import { asc, eq, sql, type AnyColumn } from 'drizzle-orm';
import { db } from '../client';
import { decrypt, UNREADABLE_TEXT } from '../encryption';
import {
	characterProfiles,
	conversations,
	dailyReflections,
	dismissedPatterns,
	journalEntries,
	memories,
	messages,
	moodLogs,
	responseFeedback,
	userProfiles,
	users,
	weeklyReflections
} from '../schema';
import { DEFAULT_DISPLAY_NAME } from './users';
import { sanitizePreferences } from '../../../settings/preferences';
import {
	type BackupCharacter,
	BACKUP_VERSION,
	orderedTimes,
	type BackupMessage,
	type UserBackup
} from '../../backup/format';

/**
 * Collects everything a user owns, for the export and the backup.
 *
 * - Every select names its columns. That list is the allow-list: a new column is never exported by
 *   accident. Embeddings, provider logs, characters and the user's ID are left out.
 * - Encrypted columns are read raw and decrypted one by one, so a single damaged value becomes a
 *   placeholder instead of making the whole export fail.
 * - Everything is read in one read-only snapshot, so nothing is half there.
 */

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function collectUserExport(userId: string, now = new Date()): Promise<UserBackup> {
	return db.transaction((tx) => collectInSnapshot(tx, userId, now), {
		isolationLevel: 'repeatable read',
		accessMode: 'read only'
	});
}

/** The stored value, past the column's own decryption. */
const raw = (column: AnyColumn) => sql<string | null>`${column}`;
const iso = (value: Date) => value.toISOString();
const isoOrNull = (value: Date | null) => value && iso(value);

/** Written the way it will be restored, so that a restored backup exports to the very same file. */
function withOrderedTimes(thread: BackupMessage[]): BackupMessage[] {
	const times = orderedTimes(thread.map(({ createdAt }) => new Date(createdAt)));
	return thread.map((message, index) => ({ ...message, createdAt: iso(times[index]) }));
}

async function collectInSnapshot(tx: Transaction, userId: string, now: Date): Promise<UserBackup> {
	let undecryptableRows = 0;
	const openOrNull = (value: string | null): string | null => {
		if (value === null) return null;
		try {
			return decrypt(value);
		} catch {
			undecryptableRows++;
			return UNREADABLE_TEXT;
		}
	};
	const open = (value: string | null): string => openOrNull(value) ?? '';

	const [user] = await tx
		.select({ displayName: raw(users.displayName) })
		.from(users)
		.where(eq(users.id, userId))
		.limit(1);
	const [profile] = await tx
		.select({
			name: raw(userProfiles.name),
			bio: raw(userProfiles.bio),
			occupation: raw(userProfiles.occupation),
			communicationStyle: userProfiles.communicationStyle,
			preferences: userProfiles.preferences
		})
		.from(userProfiles)
		.where(eq(userProfiles.id, userId))
		.limit(1);

	const memoryRows = await tx
		.select({
			id: memories.id,
			type: memories.type,
			title: raw(memories.title),
			content: raw(memories.content),
			importance: memories.importance,
			confidence: memories.confidence,
			isSensitive: memories.isSensitive,
			notRelevantCount: memories.notRelevantCount,
			completedAt: memories.completedAt,
			sourceConversationId: memories.sourceConversationId,
			sourceMessageId: memories.sourceMessageId,
			lastReferencedAt: memories.lastReferencedAt,
			createdAt: memories.createdAt,
			updatedAt: memories.updatedAt
		})
		.from(memories)
		.where(eq(memories.userId, userId))
		.orderBy(asc(memories.createdAt), asc(memories.id));

	const moodRows = await tx
		.select({
			id: moodLogs.id,
			moodLabel: moodLogs.moodLabel,
			moodScore: moodLogs.moodScore,
			energyLevel: moodLogs.energyLevel,
			stressLevel: moodLogs.stressLevel,
			note: raw(moodLogs.note),
			createdAt: moodLogs.createdAt
		})
		.from(moodLogs)
		.where(eq(moodLogs.userId, userId))
		.orderBy(asc(moodLogs.createdAt), asc(moodLogs.id));

	const dailyRows = await tx
		.select({
			id: dailyReflections.id,
			date: dailyReflections.date,
			moodSummary: raw(dailyReflections.moodSummary),
			emotionalSummary: raw(dailyReflections.emotionalSummary),
			importantEvents: raw(dailyReflections.importantEvents),
			suggestedFocus: raw(dailyReflections.suggestedFocus),
			createdAt: dailyReflections.createdAt,
			updatedAt: dailyReflections.updatedAt
		})
		.from(dailyReflections)
		.where(eq(dailyReflections.userId, userId))
		.orderBy(asc(dailyReflections.date));

	const weeklyRows = await tx
		.select({
			id: weeklyReflections.id,
			weekStart: weeklyReflections.weekStart,
			summary: raw(weeklyReflections.summary),
			whatHelped: raw(weeklyReflections.whatHelped),
			whatFeltHeavy: raw(weeklyReflections.whatFeltHeavy),
			suggestedFocus: raw(weeklyReflections.suggestedFocus),
			status: weeklyReflections.status,
			correction: raw(weeklyReflections.correction),
			createdAt: weeklyReflections.createdAt,
			updatedAt: weeklyReflections.updatedAt
		})
		.from(weeklyReflections)
		.where(eq(weeklyReflections.userId, userId))
		.orderBy(asc(weeklyReflections.weekStart));

	const patternRows = await tx
		.select({
			id: dismissedPatterns.id,
			pattern: raw(dismissedPatterns.pattern),
			createdAt: dismissedPatterns.createdAt
		})
		.from(dismissedPatterns)
		.where(eq(dismissedPatterns.userId, userId))
		.orderBy(asc(dismissedPatterns.createdAt), asc(dismissedPatterns.id));

	const characterRows = await tx
		.select({
			id: characterProfiles.id,
			name: raw(characterProfiles.name),
			description: raw(characterProfiles.description),
			look: characterProfiles.tone,
			traits: characterProfiles.traits,
			guide: raw(characterProfiles.systemPrompt),
			createdAt: characterProfiles.createdAt,
			updatedAt: characterProfiles.updatedAt
		})
		.from(characterProfiles)
		.where(eq(characterProfiles.userId, userId))
		.orderBy(asc(characterProfiles.createdAt), asc(characterProfiles.id));

	const entryRows = await tx
		.select({
			id: journalEntries.id,
			kind: journalEntries.kind,
			day: journalEntries.day,
			title: raw(journalEntries.title),
			content: raw(journalEntries.content),
			isDraft: journalEntries.isDraft,
			moodLogId: journalEntries.moodLogId,
			conversationId: journalEntries.conversationId,
			createdAt: journalEntries.createdAt,
			updatedAt: journalEntries.updatedAt
		})
		.from(journalEntries)
		.where(eq(journalEntries.userId, userId))
		.orderBy(asc(journalEntries.day), asc(journalEntries.createdAt), asc(journalEntries.id));

	const conversationRows = await tx
		.select({
			id: conversations.id,
			title: raw(conversations.title),
			summary: raw(conversations.summary),
			summaryThroughMessageId: conversations.summaryThroughMessageId,
			activeCharacterId: conversations.activeCharacterId,
			characterTone: characterProfiles.tone,
			memoryExtractionEnabled: conversations.memoryExtractionEnabled,
			lastEmotionLabel: conversations.lastEmotionLabel,
			lastMoodScore: conversations.lastMoodScore,
			createdAt: conversations.createdAt,
			updatedAt: conversations.updatedAt
		})
		.from(conversations)
		.leftJoin(characterProfiles, eq(conversations.activeCharacterId, characterProfiles.id))
		.where(eq(conversations.userId, userId))
		.orderBy(asc(conversations.createdAt), asc(conversations.id));

	// Joined on the owning conversation, so only this user's messages are read.
	const messageRows = await tx
		.select({
			conversationId: messages.conversationId,
			id: messages.id,
			role: messages.role,
			content: raw(messages.content),
			provider: messages.provider,
			model: messages.model,
			emotionLabel: messages.emotionLabel,
			moodScore: messages.moodScore,
			emotionConfidence: messages.emotionConfidence,
			replyToId: messages.replyToId,
			ratingType: responseFeedback.feedbackType,
			ratedAt: responseFeedback.createdAt,
			ratingUpdatedAt: responseFeedback.updatedAt,
			createdAt: messages.createdAt
		})
		.from(messages)
		.innerJoin(conversations, eq(messages.conversationId, conversations.id))
		.leftJoin(responseFeedback, eq(responseFeedback.messageId, messages.id))
		.where(eq(conversations.userId, userId))
		.orderBy(asc(messages.createdAt), asc(messages.id));

	const threads = new Map<string, BackupMessage[]>(conversationRows.map(({ id }) => [id, []]));
	for (const row of messageRows) {
		const { conversationId, ratingType, ratedAt, ratingUpdatedAt, ...message } = row;
		threads.get(conversationId)!.push({
			...message,
			role: message.role as BackupMessage['role'],
			content: open(message.content),
			rating:
				ratingType && ratedAt && ratingUpdatedAt
					? {
							type: ratingType as NonNullable<BackupMessage['rating']>['type'],
							createdAt: iso(ratedAt),
							updatedAt: iso(ratingUpdatedAt)
						}
					: null,
			createdAt: iso(message.createdAt)
		});
	}

	const displayName = profile ? '' : open(user?.displayName ?? '');
	return {
		exportedAt: iso(now),
		app: { name: 'MOONDAY', schemaVersion: BACKUP_VERSION },
		profile: {
			// The stand-in for "has not said yet" would come back as a name after a restore.
			name: profile ? open(profile.name) : displayName === DEFAULT_DISPLAY_NAME ? '' : displayName,
			bio: openOrNull(profile?.bio ?? null),
			occupation: openOrNull(profile?.occupation ?? null),
			communicationStyle: profile?.communicationStyle ?? {},
			preferences: sanitizePreferences(profile?.preferences ?? {})
		},
		memories: memoryRows.map((row) => ({
			...row,
			type: row.type as UserBackup['memories'][number]['type'],
			title: open(row.title),
			content: open(row.content),
			lastReferencedAt: isoOrNull(row.lastReferencedAt),
			completedAt: isoOrNull(row.completedAt),
			createdAt: iso(row.createdAt),
			updatedAt: iso(row.updatedAt)
		})),
		moodLogs: moodRows.map((row) => ({
			...row,
			note: openOrNull(row.note),
			createdAt: iso(row.createdAt)
		})),
		dailyReflections: dailyRows.map((row) => ({
			...row,
			moodSummary: openOrNull(row.moodSummary),
			emotionalSummary: openOrNull(row.emotionalSummary),
			importantEvents: openOrNull(row.importantEvents),
			suggestedFocus: openOrNull(row.suggestedFocus),
			createdAt: iso(row.createdAt),
			updatedAt: iso(row.updatedAt)
		})),
		weeklyReflections: weeklyRows.map((row) => ({
			...row,
			summary: open(row.summary),
			whatHelped: open(row.whatHelped),
			whatFeltHeavy: open(row.whatFeltHeavy),
			suggestedFocus: open(row.suggestedFocus),
			status: row.status as UserBackup['weeklyReflections'][number]['status'],
			correction: openOrNull(row.correction),
			createdAt: iso(row.createdAt),
			updatedAt: iso(row.updatedAt)
		})),
		dismissedPatterns: patternRows.map((row) => ({
			...row,
			pattern: open(row.pattern),
			createdAt: iso(row.createdAt)
		})),
		journalEntries: entryRows.map((row) => ({
			...row,
			kind: row.kind as UserBackup['journalEntries'][number]['kind'],
			title: openOrNull(row.title),
			content: open(row.content),
			createdAt: iso(row.createdAt),
			updatedAt: iso(row.updatedAt)
		})),
		characters: characterRows.map((row) => ({
			...row,
			name: open(row.name),
			description: openOrNull(row.description),
			guide: open(row.guide),
			traits: row.traits as BackupCharacter['traits'],
			createdAt: iso(row.createdAt),
			updatedAt: iso(row.updatedAt)
		})),
		conversations: conversationRows.map((row) => ({
			...row,
			title: openOrNull(row.title),
			summary: openOrNull(row.summary),
			createdAt: iso(row.createdAt),
			updatedAt: iso(row.updatedAt),
			messages: withOrderedTimes(threads.get(row.id)!)
		})),
		undecryptableRows
	};
}
