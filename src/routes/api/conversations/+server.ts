import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { notFound, userRoute } from '$lib/server/http';
import { resolveCharacter } from '$lib/server/characters/resolve';
import { hydrateAssistantEmotions } from '$lib/server/conversations/emotion';
import {
	branchConversation,
	listConversations,
	startConversation
} from '$lib/server/db/queries/conversations';
import { getFeedbackForMessages } from '$lib/server/db/queries/feedback';
import {
	getMessagePage,
	getMessagesFrom,
	MESSAGE_PAGE_SIZE,
	type MessagePageCursor
} from '$lib/server/db/queries/messages';

async function loadPage(
	userId: string,
	conversationId: string,
	{ fromId, ...cursor }: MessagePageCursor & { fromId?: string } = {}
) {
	const page = fromId
		? await getMessagesFrom(userId, conversationId, fromId)
		: await getMessagePage(userId, conversationId, cursor);
	if (!page) throw notFound('message');
	const { messages, hasMore } = page;
	const feedback = await getFeedbackForMessages(
		userId,
		messages.filter(({ role }) => role === 'assistant').map(({ id }) => id)
	);
	return {
		messages: hydrateAssistantEmotions(messages).map((message) =>
			message.role === 'assistant'
				? { ...message, feedbackType: feedback.get(message.id) ?? null }
				: message
		),
		hasMore
	};
}

const listSchema = z.object({
	/** With an ID, one page of that conversation; without, every conversation and its newest page. */
	conversationId: z.uuid().optional(),
	before: z.coerce.date().optional(),
	beforeId: z.uuid().optional(),
	/** Instead of a page: from shortly before this message up to the newest. */
	fromId: z.uuid().optional(),
	limit: z.coerce.number().int().min(10).max(100).default(MESSAGE_PAGE_SIZE)
});

export const GET = userRoute(
	{
		operation: 'conversations.list',
		query: listSchema,
		failure: {
			code: 'CONVERSATIONS_UNAVAILABLE',
			message: () => say.refusals.conversationsNotLoaded
		}
	},
	async ({ user, query: { conversationId, ...cursor } }) => {
		if (conversationId) {
			const [conversation] = await listConversations(user.id, conversationId);
			if (!conversation) throw notFound('conversation');
			return json({ conversation, ...(await loadPage(user.id, conversationId, cursor)) });
		}

		const conversations = await listConversations(user.id);
		const pages = await Promise.all(
			conversations.map(async ({ id }) => ({ id, ...(await loadPage(user.id, id)) }))
		);
		return json({
			conversations,
			messages: Object.fromEntries(pages.map(({ id, messages }) => [id, messages])),
			hasOlderMessages: Object.fromEntries(pages.map(({ id, hasMore }) => [id, hasMore]))
		});
	}
);

const createSchema = z.object({
	characterId: z.string().trim().min(1).max(100).optional(),
	/** Together: branch from this message of this conversation instead of starting fresh. */
	sourceConversationId: z.uuid().optional(),
	sourceMessageId: z.uuid().optional()
});

export const POST = userRoute(
	{
		operation: 'conversations.create',
		rateLimit: 'write',
		body: createSchema,
		bodyOptional: true,
		failure: {
			code: 'CONVERSATION_CREATE_FAILED',
			message: () => say.refusals.conversationNotCreated
		}
	},
	async ({ user, body: { characterId, sourceConversationId, sourceMessageId } }) => {
		if (sourceConversationId && sourceMessageId) {
			const branch = await branchConversation(user.id, sourceConversationId, sourceMessageId);
			if (!branch) throw notFound('message');
			return json(
				{
					conversation: branch.conversation,
					messages: branch.messages.slice(-MESSAGE_PAGE_SIZE),
					hasMoreMessages: branch.messages.length > MESSAGE_PAGE_SIZE
				},
				{ status: 201 }
			);
		}

		const character = await resolveCharacter(user.id, characterId);
		const { conversation, greeting } = await startConversation(user.id, character);
		return json(
			{
				conversation: { ...conversation, characterKey: character.key },
				messages: [greeting]
			},
			{ status: 201 }
		);
	}
);
