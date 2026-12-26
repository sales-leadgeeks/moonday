import { rememberedSafety } from '$lib/server/chat/safety';
import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { LOCAL_PROVIDER } from '$lib/config/provider-defaults';
import { notFound, userRoute } from '$lib/server/http';
import { momentSchema } from '$lib/server/http/schemas';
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
	{ fromId, afterId, ...cursor }: MessagePageCursor & { fromId?: string; afterId?: string } = {}
) {
	const start = fromId ?? afterId;
	const page = start
		? await getMessagesFrom(userId, conversationId, start, {
				goOn: !fromId,
				limit: cursor.limit
			})
		: { hasNewer: false, ...(await getMessagePage(userId, conversationId, cursor)) };
	if (!page) throw notFound('message');
	const { messages, hasMore, hasNewer } = page;
	const feedback = await getFeedbackForMessages(
		userId,
		messages.filter(({ role }) => role === 'assistant').map(({ id }) => id)
	);
	return {
		messages: hydrateAssistantEmotions(messages).map((message) =>
			message.role === 'assistant'
				? { ...message, feedbackType: feedback.get(message.id) ?? null }
				: withSafety(message)
		),
		hasMore,
		hasNewer
	};
}

/** The card for what only the AI service noticed, also in another tab and after a reload. */
function withSafety<Message extends { id: string; content: string }>(message: Message) {
	const safety = rememberedSafety(message);
	return safety ? { ...message, safety } : message;
}

const listSchema = z.object({
	/**
	 * With an ID, one page of that conversation. Without, every conversation, each with the beginning of its
	 * last message, and the newest page of the one that is open.
	 */
	conversationId: z.uuid().optional(),
	before: momentSchema.optional(),
	beforeId: z.uuid().optional(),
	/** A page that begins shortly before this message. */
	fromId: z.uuid().optional(),
	/** The page after this message. */
	afterId: z.uuid().optional(),
	/** Without `conversationId`: which conversation is open. The newest one, if this is not there. */
	open: z.uuid().optional(),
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
	async ({ user, query: { conversationId, open, ...cursor } }) => {
		if (conversationId) {
			const [conversation] = await listConversations(user.id, conversationId);
			if (!conversation) throw notFound('conversation');
			return json({ conversation, ...(await loadPage(user.id, conversationId, cursor)) });
		}

		const conversations = await listConversations(user.id);
		const shown = conversations.find(({ id }) => id === open) ?? conversations[0];
		const page = shown && (await loadPage(user.id, shown.id));
		return json({
			conversations,
			messages: shown ? { [shown.id]: page.messages } : {},
			hasOlderMessages: shown ? { [shown.id]: page.hasMore } : {}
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
			const lastAsked = branch.messages.findLast(({ provider }) => provider)?.provider;
			return json(
				{
					conversation: { ...branch.conversation, isKeptLocal: lastAsked === LOCAL_PROVIDER },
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
