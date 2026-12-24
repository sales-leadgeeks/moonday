import { getConfig } from '$lib/server/config';
import { createRequestAbortScope, isChatTurnCancelled } from '$lib/server/chat/lifecycle';
import { runPreparedTurn } from '$lib/server/chat/reply';
import {
	assertMediaSupported,
	chatRequestSchema,
	isOrdinaryTurn,
	MAX_CHAT_BODY_BYTES
} from '$lib/server/chat/request';
import { clientClosedResponse, jsonResponse, streamResponse } from '$lib/server/chat/transport';
import { runChatTurn } from '$lib/server/chat/turn';
import { prepareVariantTurn } from '$lib/server/chat/variant';
import { userRoute } from '$lib/server/http';

export const POST = userRoute(
	{
		operation: 'chat.reply',
		rateLimit: 'chat',
		body: chatRequestSchema,
		maxBodyBytes: MAX_CHAT_BODY_BYTES
	},
	async ({ event, user, body }) => {
		assertMediaSupported(body, getConfig());
		const respond = body.stream ? streamResponse : jsonResponse;
		// Bound before any work starts, so a disconnect also stops the preparation.
		const scope = createRequestAbortScope(event.request.signal);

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
