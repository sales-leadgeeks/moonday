import { and, desc, eq, isNotNull, lt, or } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { SearchHit, SearchResults } from '../../types/search';
import { db } from '../db/client';
import { conversations, journalEntries, memories, messages, moodLogs } from '../db/schema';
import { containsAll, excerptOf, termsOf } from './match';

/**
 * Looks for words in everything the user wrote or kept. The database only has it encrypted, so it is read and
 * opened here, piece by piece, newest first. Neither the words nor what was found is stored or logged.
 */
const MAX_HITS = { conversation: 5, memory: 8, entry: 8, checkIn: 8, message: 20 } as const;
const PAGE = 500;
/** After this long the user gets what there is, and may ask for more. */
const TIME_MS = 1_500;

async function inConversationTitles(userId: string, terms: string[]): Promise<SearchHit[]> {
	const rows = await db
		.select({
			id: conversations.id,
			title: conversations.title,
			updatedAt: conversations.updatedAt
		})
		.from(conversations)
		.where(eq(conversations.userId, userId))
		.orderBy(desc(conversations.updatedAt));
	return rows
		.filter(({ title }) => title && containsAll(title, terms))
		.slice(0, MAX_HITS.conversation)
		.map(({ id, title, updatedAt }) => ({
			kind: 'conversation',
			id,
			title: null,
			...excerptOf(title!, terms),
			at: updatedAt.toISOString()
		}));
}

async function inMemories(userId: string, terms: string[]): Promise<SearchHit[]> {
	const rows = await db
		.select({
			id: memories.id,
			title: memories.title,
			content: memories.content,
			createdAt: memories.createdAt
		})
		.from(memories)
		.where(eq(memories.userId, userId))
		.orderBy(desc(memories.updatedAt));
	return rows
		.filter(({ title, content }) => containsAll(`${title}\n${content}`, terms))
		.slice(0, MAX_HITS.memory)
		.map(({ id, title, content, createdAt }) => ({
			kind: 'memory',
			id,
			title,
			...excerptOf(content, terms),
			at: createdAt.toISOString()
		}));
}

async function inJournal(userId: string, terms: string[]): Promise<SearchHit[]> {
	const rows = await db
		.select({
			id: journalEntries.id,
			title: journalEntries.title,
			content: journalEntries.content,
			day: journalEntries.day
		})
		.from(journalEntries)
		.where(eq(journalEntries.userId, userId))
		.orderBy(desc(journalEntries.day), desc(journalEntries.createdAt));
	return rows
		.filter(({ title, content }) => containsAll(`${title ?? ''}\n${content}`, terms))
		.slice(0, MAX_HITS.entry)
		.map(({ id, title, content, day }) => ({
			kind: 'entry',
			id,
			title,
			...excerptOf(content, terms),
			at: day
		}));
}

/** The notes that check-ins were given. */
async function inCheckIns(userId: string, terms: string[]): Promise<SearchHit[]> {
	const rows = await db
		.select({
			id: moodLogs.id,
			moodLabel: moodLogs.moodLabel,
			note: moodLogs.note,
			createdAt: moodLogs.createdAt
		})
		.from(moodLogs)
		.where(and(eq(moodLogs.userId, userId), isNotNull(moodLogs.note)))
		.orderBy(desc(moodLogs.createdAt));
	return rows
		.filter(({ note }) => note && containsAll(note, terms))
		.slice(0, MAX_HITS.checkIn)
		.map(({ id, moodLabel, note, createdAt }) => ({
			kind: 'checkIn',
			id,
			title: moodLabel,
			...excerptOf(note!, terms),
			at: createdAt.toISOString()
		}));
}

/** Compared inside the database, whose times are finer than a JavaScript date. */
function olderThan(userId: string, messageId: string) {
	const anchor = alias(messages, 'anchor');
	const anchorConversation = alias(conversations, 'anchor_conversation');
	const anchorTime = db
		.select({ createdAt: anchor.createdAt })
		.from(anchor)
		.innerJoin(anchorConversation, eq(anchor.conversationId, anchorConversation.id))
		.where(and(eq(anchor.id, messageId), eq(anchorConversation.userId, userId)));
	return or(
		lt(messages.createdAt, anchorTime),
		and(eq(messages.createdAt, anchorTime), lt(messages.id, messageId))
	);
}

async function inMessages(
	userId: string,
	terms: string[],
	after: string | undefined,
	signal: AbortSignal | undefined
): Promise<SearchResults> {
	const hits: SearchHit[] = [];
	const started = Date.now();
	let last = after;
	for (;;) {
		signal?.throwIfAborted();
		const rows = await db
			.select({
				id: messages.id,
				role: messages.role,
				content: messages.content,
				createdAt: messages.createdAt,
				conversationId: messages.conversationId,
				conversation: conversations.title
			})
			.from(messages)
			.innerJoin(conversations, eq(messages.conversationId, conversations.id))
			.where(and(eq(conversations.userId, userId), last ? olderThan(userId, last) : undefined))
			.orderBy(desc(messages.createdAt), desc(messages.id))
			.limit(PAGE);
		for (const { id, role, content, createdAt, conversationId, conversation } of rows) {
			last = id;
			if (role === 'system' || !containsAll(content, terms)) continue;
			hits.push({
				kind: 'message',
				id,
				title: conversation,
				...excerptOf(content, terms),
				at: createdAt.toISOString(),
				conversationId,
				role: role === 'assistant' ? 'assistant' : 'user'
			});
			if (hits.length === MAX_HITS.message) break;
		}
		const isEnd = rows.length < PAGE && rows.at(-1)?.id === last;
		if (rows.length === 0 || isEnd) return { hits, next: null };
		if (hits.length === MAX_HITS.message || Date.now() - started > TIME_MS) {
			return { hits, next: last! };
		}
	}
}

/** With `after`, only older messages: everything else has been shown already. */
export async function searchEverything(
	userId: string,
	query: string,
	{ after, signal }: { after?: string; signal?: AbortSignal } = {}
): Promise<SearchResults> {
	const terms = termsOf(query);
	if (terms.length === 0) return { hits: [], next: null };
	const others = after
		? []
		: [
				...(await inConversationTitles(userId, terms)),
				...(await inMemories(userId, terms)),
				...(await inJournal(userId, terms)),
				...(await inCheckIns(userId, terms))
			];
	const { hits, next } = await inMessages(userId, terms, after, signal);
	return { hits: [...others, ...hits], next };
}
