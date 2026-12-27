import { say } from '$lib/server/messages';
import { z } from 'zod';
import { CHARACTER_LIMITS } from '../../characters/types';
import { traitsSchema } from '../characters/schema';
import { DEFAULT_DISPLAY_NAME } from '../../settings/profile';
import { ENTRY_KINDS } from '../../types/journal';
import { MEMORY_TYPES } from '../../types/memory';
import { RESPONSE_FEEDBACK_TYPES } from '../../types/feedback';
import { userPreferencesSchema } from '../settings/schema';

/**
 * The backup file: everything a user owns, in a form that does not depend on this installation's
 * database. The number goes up whenever something is added or changes meaning, and older files are
 * brought up to date on reading, so every backup ever made stays usable.
 *
 * - 1: first export, which could not be read back in.
 * - 2: complete enough to restore from: communication style, message ratings, memory sources, and which
 *   character and memory setting a conversation has.
 * - 3: how often a memory did not belong, when a goal was done, dismissed patterns, journal entries,
 *   and the user's own characters. Later also which message a reply answers: a file without it is complete, and an
 *   older MOONDAY reads one that has it, so the number stayed.
 */
export const BACKUP_VERSION = 3;

/** In the form the database gives them back, or a comparison would take one ID for two. */
const id = z.uuid().toLowerCase();
/** The calendar of the database begins with the year 1. */
const NO_YEAR = (value: string) => !value.startsWith('0000');
const time = z.iso.datetime().refine(NO_YEAR, 'No such time');
/** What PostgreSQL cannot store in a plain column: a character with the code zero, and half an emoji. */
const isStorable = (value: string) => !value.includes('\0') && value.isWellFormed();
function isStorableThroughout(value: unknown): boolean {
	let isFine = true;
	JSON.stringify(value, (key, inner) => {
		if (!isStorable(key) || (typeof inner === 'string' && !isStorable(inner))) isFine = false;
		return inner;
	});
	return isFine;
}
/**
 * What people wrote. It is stored encrypted, so such a character can be in there, for example from another program. It means
 * nothing and nobody sees it; for its sake no backup is refused.
 */
const text = z
	.string()
	.max(200_000)
	.transform((value) => value.replaceAll('\0', '').toWellFormed());
const optionalText = text.nullable();
const score = z.number().int().min(-5).max(5);
const level = z.number().int().min(1).max(5).nullable();
/** Stored as it is, so it has to be possible. */
const name = (most: number) => z.string().max(most).refine(isStorable, 'Unreadable characters');
const label = name(50);
const day = z.iso.date().refine(NO_YEAR, 'No such day');

const unique = <T extends { id: string }>(schema: z.ZodType<T>) =>
	z
		.array(schema)
		.refine((rows) => new Set(rows.map(({ id }) => id)).size === rows.length, 'Repeated ID');

const messageSchema = z.object({
	id,
	role: z.enum(['user', 'assistant']),
	content: text,
	provider: name(100).nullable(),
	model: name(200).nullable(),
	emotionLabel: label.nullable(),
	moodScore: score.nullable(),
	emotionConfidence: z.number().min(0).max(1).nullable(),
	rating: z
		.object({ type: z.enum(RESPONSE_FEEDBACK_TYPES), createdAt: time, updatedAt: time })
		.nullable(),
	/** The message a reply answers; an earlier one of the same conversation. */
	replyToId: id.nullable().default(null),
	createdAt: time
});

const conversationSchema = z.object({
	id,
	title: optionalText,
	summary: optionalText,
	/** The message the recap reaches to; one of `messages`. */
	summaryThroughMessageId: id.nullable(),
	/** Characters differ between installations, so the tone is the way to find an equivalent one. */
	activeCharacterId: id.nullable(),
	characterTone: z.string().max(100).nullable(),
	memoryExtractionEnabled: z.boolean(),
	lastEmotionLabel: label.nullable(),
	lastMoodScore: score.nullable(),
	createdAt: time,
	updatedAt: time,
	messages: unique(messageSchema)
});

const memorySchema = z.object({
	id,
	/** An early version took any word over its API. What it was called is no reason to refuse a whole backup. */
	type: z
		.string()
		.max(100)
		.transform((type) => MEMORY_TYPES.find((known) => known === type) ?? 'core_memory'),
	title: text,
	content: text,
	importance: z.number().int().min(1).max(10),
	confidence: z.number().min(0).max(1),
	isSensitive: z.boolean(),
	notRelevantCount: z.number().int().min(0).max(100),
	completedAt: time.nullable(),
	sourceConversationId: id.nullable(),
	sourceMessageId: id.nullable(),
	lastReferencedAt: time.nullable(),
	createdAt: time,
	updatedAt: time
});

export const backupSchema = z.object({
	exportedAt: time,
	app: z.object({ name: z.literal('MOONDAY'), schemaVersion: z.literal(BACKUP_VERSION) }),
	profile: z.object({
		name: text,
		bio: optionalText,
		occupation: optionalText,
		communicationStyle: z
			.record(z.string().max(100), z.unknown())
			.refine(isStorableThroughout, 'Unreadable characters'),
		preferences: userPreferencesSchema
	}),
	memories: unique(memorySchema),
	moodLogs: unique(
		z.object({
			id,
			moodLabel: label,
			moodScore: score,
			energyLevel: level,
			stressLevel: level,
			note: optionalText,
			createdAt: time
		})
	),
	dailyReflections: unique(
		z.object({
			id,
			date: day,
			moodSummary: optionalText,
			emotionalSummary: optionalText,
			importantEvents: optionalText,
			suggestedFocus: optionalText,
			createdAt: time,
			updatedAt: time
		})
	),
	weeklyReflections: unique(
		z.object({
			id,
			weekStart: day,
			summary: text,
			whatHelped: text,
			whatFeltHeavy: text,
			suggestedFocus: text,
			status: z.enum(['active', 'dismissed', 'corrected']),
			correction: optionalText,
			createdAt: time,
			updatedAt: time
		})
	),
	dismissedPatterns: unique(z.object({ id, pattern: text, createdAt: time })),
	journalEntries: unique(
		z.object({
			id,
			kind: z.enum(ENTRY_KINDS),
			day,
			title: optionalText,
			content: text,
			isDraft: z.boolean(),
			moodLogId: id.nullable(),
			conversationId: id.nullable(),
			createdAt: time,
			updatedAt: time
		})
	),
	characters: unique(
		z.object({
			id,
			// The limits of the editor. A character outside them could not answer.
			name: z.string().min(1).max(CHARACTER_LIMITS.name),
			description: z.string().max(CHARACTER_LIMITS.description).nullable(),
			look: name(100).nullable(),
			traits: traitsSchema,
			guide: z.string().max(CHARACTER_LIMITS.guide),
			createdAt: time,
			updatedAt: time
		})
	),
	conversations: unique(conversationSchema).refine((conversations) => {
		const ids = conversations.flatMap(({ messages }) => messages.map((message) => message.id));
		return new Set(ids).size === ids.length;
	}, 'Repeated ID'),
	/** Items this installation could not decrypt when it made the file; they hold a placeholder. */
	undecryptableRows: z.number().int().min(0)
});

export type UserBackup = z.infer<typeof backupSchema>;
export type BackupConversation = UserBackup['conversations'][number];
export type BackupMessage = BackupConversation['messages'][number];
export type BackupCharacter = UserBackup['characters'][number];

/**
 * Times in a file have milliseconds, the database has finer ones. Two messages from the same millisecond
 * would lose their order, so a later message is always at least one millisecond later.
 */
export function orderedTimes(times: Date[]): Date[] {
	let previous = -Infinity;
	return times.map((time) => {
		previous = Math.max(time.getTime(), previous + 1);
		return new Date(previous);
	});
}

export type BackupProblem = 'not_a_backup' | 'newer_version' | 'invalid';

export class BackupFormatError extends Error {
	constructor(
		readonly problem: BackupProblem,
		message: string
	) {
		super(message);
		this.name = 'BackupFormatError';
	}
}

type Json = Record<string, unknown>;

/** Adds what an entry lacks. Anything that is not a list of entries is left for the validation to refuse. */
function withDefaults(entries: unknown, defaults: Json, change = (entry: Json): Json => entry) {
	if (!Array.isArray(entries)) return entries;
	return entries.map((entry) => change({ ...defaults, ...(entry as Json) }));
}

/** Until 2026-12-24 an export held the name that stands in for one nobody gave, and it would come back as the user's own. */
const withoutPlaceholder = (profile: Json): Json =>
	profile.name === DEFAULT_DISPLAY_NAME ? { ...profile, name: '' } : profile;

/** Version 1 lacked these fields; the defaults are what the application assumes without them. */
function fromVersion1(file: Json): Json {
	return {
		...file,
		app: { name: 'MOONDAY', schemaVersion: 2 },
		profile: withoutPlaceholder({ communicationStyle: {}, ...(file.profile as Json) }),
		memories: withDefaults(file.memories, {
			sourceConversationId: null,
			sourceMessageId: null,
			lastReferencedAt: null
		}),
		conversations: withDefaults(
			file.conversations,
			{ characterTone: null, memoryExtractionEnabled: true, lastMoodScore: null },
			(conversation) => ({
				...conversation,
				messages: withDefaults(conversation.messages, { rating: null })
			})
		)
	};
}

function fromVersion2(file: Json): Json {
	return {
		...file,
		app: { name: 'MOONDAY', schemaVersion: 3 },
		memories: withDefaults(file.memories, { notRelevantCount: 0, completedAt: null }),
		dismissedPatterns: [],
		journalEntries: [],
		characters: [],
		conversations: withDefaults(file.conversations, { summaryThroughMessageId: null })
	};
}

const UPGRADES: Record<number, (file: Json) => Json> = { 1: fromVersion1, 2: fromVersion2 };

/** Checks a parsed file and brings it to the current version. Throws `BackupFormatError`. */
export function readBackup(file: unknown): UserBackup {
	const app = (file as { app?: { name?: unknown; schemaVersion?: unknown } } | null)?.app;
	const version = app?.schemaVersion;
	if (app?.name !== 'MOONDAY' || typeof version !== 'number' || !Number.isInteger(version)) {
		throw new BackupFormatError('not_a_backup', say.refusals.notABackup);
	}
	if (version > BACKUP_VERSION) {
		throw new BackupFormatError('newer_version', say.refusals.backupTooNew);
	}

	let current = file as Json;
	for (let step = version; step < BACKUP_VERSION; step++) {
		const upgrade = UPGRADES[step];
		if (!upgrade) throw new BackupFormatError('not_a_backup', say.refusals.notABackup);
		current = upgrade(current);
	}
	const parsed = backupSchema.safeParse(current);
	if (parsed.success) return parsed.data;
	// Where the problem is, never what was there: values are private.
	const [{ path, code }] = parsed.error.issues;
	throw new BackupFormatError(
		'invalid',
		say.refusals.backupDamaged(path.join('.') || 'the file', code)
	);
}
