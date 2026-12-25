import { say } from '$lib/server/messages';
import { json } from '@sveltejs/kit';
import { errorResponse } from '../http/errors';
import { classifyChatTurnError, httpStatusForChatTurnError } from './errors';
import type { ChatTurnEvent } from './events';
import type { AbortScope } from './lifecycle';

/** Turns the events of a chat turn into an HTTP response: a server-sent stream or one JSON body. */

/** nginx's "client closed request"; nobody is left to read it. */
export function clientClosedResponse(): Response {
	return new Response(null, { status: 499 });
}

function toWebEvent(event: ChatTurnEvent) {
	// The web store historically receives this transport-only flag.
	if (event.type === 'done') return { ...event, savedMemory: false };
	if (event.type === 'error') {
		// `detail` can hold provider text and stays on the server and the CLI debug path.
		const { code, message } = event.error;
		return { ...event, error: { code, message } };
	}
	return event;
}

export function streamResponse(
	turn: AsyncGenerator<ChatTurnEvent, void, unknown>,
	scope: AbortScope
): Response {
	const encoder = new TextEncoder();
	const encode = (event: ChatTurnEvent) =>
		encoder.encode(`data: ${JSON.stringify(toWebEvent(event))}\n\n`);

	/** Whether somebody still listens. If not, the reply is written to its end and stored all the same. */
	let isRead = true;

	const stream = new ReadableStream<Uint8Array>({
		async start(controller) {
			try {
				for await (const event of turn) {
					if (scope.isCancelled()) break;
					if (isRead) controller.enqueue(encode(event));
				}
			} catch (error) {
				if (isRead && !scope.isCancelled()) {
					controller.enqueue(encode({ type: 'error', error: classifyChatTurnError(error) }));
				}
			} finally {
				scope.dispose();
				try {
					controller.close();
				} catch {
					// The client has already gone.
				}
			}
		},
		cancel() {
			isRead = false;
		}
	});

	return new Response(stream, {
		headers: {
			'Content-Type': 'text/event-stream',
			'Cache-Control': 'no-cache',
			Connection: 'keep-alive'
		}
	});
}

export async function jsonResponse(
	turn: AsyncGenerator<ChatTurnEvent, void, unknown>,
	scope: AbortScope
): Promise<Response> {
	let start: Extract<ChatTurnEvent, { type: 'start' }> | undefined;
	let content = '';
	try {
		for await (const event of turn) {
			if (event.type === 'start') start = event;
			else if (event.type === 'token') content += event.content;
			else if (event.type === 'error') {
				const { code, message } = event.error;
				const status = httpStatusForChatTurnError(code);
				if (!start?.safety) return errorResponse(status, code, message);
				// Whoever shows this error should show the way to help with it.
				return json(
					{ error: { code, message }, safety: start.safety },
					{ status, headers: { 'Cache-Control': 'no-store' } }
				);
			} else if (event.type === 'done') {
				return json({
					conversationId: event.conversationId,
					conversationTitle: event.conversationTitle,
					message: { role: 'assistant', content },
					emotion: start?.emotion ?? { primaryEmotion: 'neutral', moodScore: 0 },
					...(start?.safety ? { safety: start.safety } : {}),
					savedMemory: false,
					pendingMemories: event.pendingMemories
				});
			}
		}
	} finally {
		scope.dispose();
	}
	if (scope.isCancelled()) return clientClosedResponse();
	return errorResponse(500, 'INTERNAL_SERVER_ERROR', say.refusals.unexpected);
}
