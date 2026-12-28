import { getConfig } from '$lib/server/config';
import { isChatTurnCancelled } from '$lib/server/chat/lifecycle';
import { runPreparedTurn } from '$lib/server/chat/reply';
import {
	assertMediaSupported,
	chatRequestSchema,
	isOrdinaryTurn,
	MAX_CHAT_BODY_BYTES
} from '$lib/server/chat/request';
import { startReply } from '$lib/server/chat/running';
import { clientClosedResponse, jsonResponse, streamResponse } from '$lib/server/chat/transport';
import { runChatTurn } from '$lib/server/chat/turn';
import { prepareVariantTurn } from '$lib/server/chat/variant';
import { chosenFor } from '$lib/server/chat/who-answers';
import { userRoute } from '$lib/server/http';

export const POST = userRoute(
	{
		operation: 'chat.reply',
		rateLimit: 'chat',
		body: chatRequestSchema,
		maxBodyBytes: MAX_CHAT_BODY_BYTES
	},
	async ({ user, body: asked }) => {
		const { conversationId, isChosenHere } = asked;
		const provider = await chosenFor(user.id, conversationId, asked.provider, isChosenHere);
		// It is decided now, and nobody after this decides it again.
		const body = { ...asked, provider, isChosenHere: true };
		assertMediaSupported(body, getConfig());
		const respond = body.stream ? streamResponse : jsonResponse;
		// Before any work starts, so that "Stop" also stops the preparation.
		const scope = startReply(user.id, body.replyId);

		if (isOrdinaryTurn(body)) {
			return respond(runChatTurn({ ...body, userId: user.id, signal: scope.signal }), scope);
		}

		try {
			const prepared = await prepareVariantTurn(user.id, body, scope.signal);
			return respond(runPreparedTurn(prepared), scope);
		} catch (error) {
			scope.dispose();
			if (isChatTurnCancelled(error, scope.signal)) return clientClosedResponse();
			throw error;
		}
	}
);
