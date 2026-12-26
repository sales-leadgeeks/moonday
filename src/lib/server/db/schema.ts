import {
	type AnyPgColumn,
	pgTable,
	uuid,
	text,
	integer,
	boolean,
	timestamp,
	real,
	jsonb,
	customType,
	index,
	unique,
	uniqueIndex
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { vector } from 'drizzle-orm/pg-core';
import { encrypt, decryptOrPlaceholder } from './encryption';
import type { UserPreferences } from '../../settings/preferences';
import type { AccountRole } from '../../types/account';

/**
 * Personal free text. Every column that can hold something the user wrote, or something written about
 * them, uses this type. Values cannot be compared, sorted or searched in SQL. Labels, scores and times
 * stay readable because the database needs them for trends.
 */
export const encryptedText = customType<{ data: string }>({
	dataType() {
		return 'text';
	},
	toDriver(value: string): string {
		return encrypt(value);
	},
	fromDriver(value: unknown): string {
		return decryptOrPlaceholder(value as string);
	}
});

export const EMBEDDING_DIMENSION = 384;

export const users = pgTable('users', {
	id: uuid('id').defaultRandom().primaryKey(),
	displayName: encryptedText('display_name').notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().notNull()
});

/**
 * How a user signs in, when this installation asks for that. Without it (the default on a personal
 * machine) the table is empty and everything belongs to the one local user.
 */
export const accounts = pgTable(
	'accounts',
	{
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.primaryKey(),
		/** Lower case. Readable, because signing in has to look it up. */
		username: text('username').notNull().unique(),
		role: text('role').$type<AccountRole>().notNull(),
		passwordHash: text('password_hash').notNull(),
		/** The owner chose this password for somebody else, who has to replace it first. */
		mustChangePassword: boolean('must_change_password').default(false).notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(table) => [
		uniqueIndex('accounts_one_owner_idx')
			.on(table.role)
			.where(sql`${table.role} = 'owner'`)
	]
);

/** A browser that is signed in. Only a hash of its token is stored, so a copy of the database opens nothing. */
export const sessions = pgTable(
	'sessions',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		tokenHash: text('token_hash').notNull().unique(),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		lastUsedAt: timestamp('last_used_at').defaultNow().notNull(),
		expiresAt: timestamp('expires_at').notNull()
	},
	(table) => [
		index('sessions_user_idx').on(table.userId),
		index('sessions_expires_idx').on(table.expiresAt)
	]
);

export const userProfiles = pgTable('user_profiles', {
	id: uuid('id')
		.references(() => users.id, { onDelete: 'cascade' })
		.primaryKey(),
	name: encryptedText('name').notNull(),
	bio: encryptedText('bio'),
	occupation: encryptedText('occupation'),
	communicationStyle: jsonb('communication_style')
		.$type<Record<string, unknown>>()
		.default({})
		.notNull(),
	preferences: jsonb('preferences').$type<UserPreferences>().notNull().default({})
});

/**
 * Characters. Without `userId` it is a built-in one, whose content is in `characters/builtin.ts`. With one it
 * is what a user made for themselves, so its words are encrypted.
 */
export const characterProfiles = pgTable(
	'character_profiles',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
		name: encryptedText('name').notNull(),
		description: encryptedText('description'),
		/** The key of a built-in character: itself, or the one whose face this one borrows. */
		tone: text('tone'),
		traits: jsonb('traits').$type<Record<string, number>>().notNull().default({}),
		exampleDialogues: jsonb('example_dialogues').$type<string[]>().default([]),
		temperature: real('temperature').default(0.7).notNull(),
		systemPrompt: encryptedText('system_prompt').notNull(),
		isDefault: boolean('is_default').default(false).notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(table) => [index('character_profiles_user_idx').on(table.userId)]
);

export const conversations = pgTable(
	'conversations',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		title: encryptedText('title'),
		activeCharacterId: uuid('active_character_id').references(() => characterProfiles.id, {
			onDelete: 'set null'
		}),
		/** A recap of everything up to `summaryThroughMessageId`. Without that message it says nothing. */
		summary: encryptedText('summary'),
		summaryThroughMessageId: uuid('summary_through_message_id').references(
			(): AnyPgColumn => messages.id,
			{ onDelete: 'set null' }
		),
		memoryExtractionEnabled: boolean('memory_extraction_enabled').default(true).notNull(),
		lastEmotionLabel: text('last_emotion_label'),
		lastMoodScore: integer('last_mood_score'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(table) => [
		index('conversations_user_updated_idx').on(table.userId, table.updatedAt),
		index('conversations_active_character_idx').on(table.activeCharacterId),
		index('conversations_summary_through_idx').on(table.summaryThroughMessageId)
	]
);

export const messages = pgTable(
	'messages',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		conversationId: uuid('conversation_id')
			.references(() => conversations.id, { onDelete: 'cascade' })
			.notNull(),
		role: text('role').notNull(), // 'user' | 'assistant'
		content: encryptedText('content').notNull(),
		/** Who wrote a reply. On a message of the user: who was asked for one, unless that was left to the router. */
		provider: text('provider'),
		model: text('model'),
		emotionLabel: text('emotion_label'),
		moodScore: integer('mood_score'),
		emotionConfidence: real('emotion_confidence'),
		/** The message a reply answers. Replies from before 0023, in branches and from backups do not know. */
		replyToId: uuid('reply_to_id').references((): AnyPgColumn => messages.id, {
			onDelete: 'set null'
		}),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(table) => [
		index('messages_conversation_created_idx').on(table.conversationId, table.createdAt, table.id),
		// Looked up whenever a message is deleted.
		index('messages_reply_to_idx').on(table.replyToId)
	]
);

export const moodLogs = pgTable(
	'mood_logs',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		moodLabel: text('mood_label').notNull(),
		moodScore: integer('mood_score').notNull(), // -5 to 5
		energyLevel: integer('energy_level'),
		stressLevel: integer('stress_level'),
		note: encryptedText('note'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(table) => [index('mood_logs_user_created_idx').on(table.userId, table.createdAt)]
);

export const memories = pgTable(
	'memories',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		type: text('type').notNull(), // e.g. 'core_memory', 'preference', 'emotional_pattern', 'project_memory', 'relationship_context', 'personal_goal', 'recurring_problem', 'reflection'
		title: encryptedText('title').notNull(),
		content: encryptedText('content').notNull(),
		importance: integer('importance').notNull(), // 1 to 10
		confidence: real('confidence').notNull(), // 0.0 to 1.0
		// The user approved the memory itself, so it outlives the conversation it came from.
		sourceConversationId: uuid('source_conversation_id').references(() => conversations.id, {
			onDelete: 'set null'
		}),
		sourceMessageId: uuid('source_message_id').references(() => messages.id, {
			onDelete: 'set null'
		}),
		lastReferencedAt: timestamp('last_referenced_at'),
		isSensitive: boolean('is_sensitive').default(false).notNull(),
		/** How often the user said it did not belong in a conversation. Only lowers its rank. */
		notRelevantCount: integer('not_relevant_count').default(0).notNull(),
		/** When the user said that a goal or an open thread is done. It then no longer comes up by itself. */
		completedAt: timestamp('completed_at'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(table) => [
		index('memories_user_updated_idx').on(table.userId, table.updatedAt),
		index('memories_source_conversation_idx').on(table.sourceConversationId),
		index('memories_source_message_idx').on(table.sourceMessageId)
	]
);

export const memoryEmbeddings = pgTable(
	'memory_embeddings',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		memoryId: uuid('memory_id')
			.references(() => memories.id, { onDelete: 'cascade' })
			.notNull(),
		embedding: vector('embedding', { dimensions: EMBEDDING_DIMENSION }).notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(table) => [
		// One vector per memory. There is deliberately no vector index: an exact scan over 5,000 memories
		// takes about 6 ms, and an approximate one can miss matches once it is filtered by user.
		unique('memory_embeddings_memory_idx').on(table.memoryId)
	]
);

export const dailyReflections = pgTable(
	'daily_reflections',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		date: text('date').notNull(), // 'YYYY-MM-DD'
		moodSummary: encryptedText('mood_summary'),
		emotionalSummary: encryptedText('emotional_summary'),
		importantEvents: encryptedText('important_events'),
		suggestedFocus: encryptedText('suggested_focus'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(table) => [unique('daily_reflections_user_date_idx').on(table.userId, table.date)]
);

export const weeklyReflections = pgTable(
	'weekly_reflections',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		weekStart: text('week_start').notNull(),
		summary: encryptedText('summary').notNull(),
		whatHelped: encryptedText('what_helped').notNull(),
		whatFeltHeavy: encryptedText('what_felt_heavy').notNull(),
		suggestedFocus: encryptedText('suggested_focus').notNull(),
		status: text('status').default('active').notNull(),
		correction: encryptedText('correction'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(table) => [unique('weekly_reflections_user_week_idx').on(table.userId, table.weekStart)]
);

/**
 * What the user wrote for themselves, freely or along the questions of a guided reflection. No AI service
 * sees an entry unless the user takes it into a conversation.
 */
export const journalEntries = pgTable(
	'journal_entries',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		kind: text('kind').default('free').notNull(),
		/** The user's calendar day, 'YYYY-MM-DD'. */
		day: text('day').notNull(),
		title: encryptedText('title'),
		content: encryptedText('content').notNull(),
		isDraft: boolean('is_draft').default(false).notNull(),
		moodLogId: uuid('mood_log_id').references(() => moodLogs.id, { onDelete: 'set null' }),
		conversationId: uuid('conversation_id').references(() => conversations.id, {
			onDelete: 'set null'
		}),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(table) => [
		index('journal_entries_user_day_idx').on(table.userId, table.day),
		index('journal_entries_mood_log_idx').on(table.moodLogId),
		index('journal_entries_conversation_idx').on(table.conversationId)
	]
);

/** Patterns the user did not recognize themselves in, so that they are not shown again. */
export const dismissedPatterns = pgTable(
	'dismissed_patterns',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		/** For example `topic:work:heavier`. It may name what somebody wrote about, so it is encrypted. */
		pattern: encryptedText('pattern').notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(table) => [index('dismissed_patterns_user_idx').on(table.userId)]
);

export const responseFeedback = pgTable(
	'response_feedback',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: uuid('user_id')
			.references(() => users.id, { onDelete: 'cascade' })
			.notNull(),
		messageId: uuid('message_id')
			.references(() => messages.id, { onDelete: 'cascade' })
			.notNull(),
		feedbackType: text('feedback_type').notNull(),
		provider: text('provider'),
		model: text('model'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(table) => [
		unique('response_feedback_user_message_idx').on(table.userId, table.messageId),
		index('response_feedback_message_idx').on(table.messageId)
	]
);

export const aiProviderLogs = pgTable(
	'ai_provider_logs',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		provider: text('provider').notNull(),
		model: text('model').notNull(),
		inputTokens: integer('input_tokens'),
		outputTokens: integer('output_tokens'),
		latencyMs: integer('latency_ms'),
		costEstimate: real('cost_estimate'),
		/** 'ok' | 'error' | 'cancelled' */
		outcome: text('outcome').default('ok').notNull(),
		/** A `ProviderErrorCategory`; never the provider's own message. */
		errorCategory: text('error_category'),
		firstTokenMs: integer('first_token_ms'),
		/** The provider that failed just before this one was asked. */
		fallbackFrom: text('fallback_from'),
		requestType: text('request_type').notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(table) => [index('ai_provider_logs_created_idx').on(table.createdAt)]
);
