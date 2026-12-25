import { runInBackground } from '../background';
import { createAbortScope, type AbortScope } from './lifecycle';

/**
 * The replies that are being written, so that "Stop" can reach them. The browser makes up an ID for each and names it
 * again to stop it. That a connection has ended does not stop a reply: Bun does not report it, and somebody who reloads
 * the page or walks into a tunnel still wants the answer.
 */
type Running = { scope: AbortScope; ended: Promise<void> };
const running = new Map<string, Running>();

/** "Stop" may overtake the request it is meant for. */
const stoppedBefore = new Map<string, number>();
const REMEMBERED_MS = 60_000;

/** An ID counts only together with its user: nobody can stop the reply of somebody else. */
const keyOf = (userId: string, replyId: string) => `${userId}/${replyId}`;

export function startReply(userId: string, replyId: string | undefined): AbortScope {
	const { promise: ended, resolve } = Promise.withResolvers<void>();
	const key = replyId && keyOf(userId, replyId);
	const scope = createAbortScope(() => {
		if (key && running.get(key)?.scope === scope) running.delete(key);
		resolve();
	});
	// The database stays open until it is written, also when nobody listens any more.
	runInBackground('write_reply', () => ended);
	if (key) {
		running.set(key, { scope, ended });
		if (stoppedBefore.delete(key)) scope.cancel();
	}
	return scope;
}

/** Resolves once nothing more will be stored. A reply that is stored already stays. */
export async function stopReply(userId: string, replyId: string): Promise<void> {
	const now = Date.now();
	for (const [key, at] of stoppedBefore) if (now - at > REMEMBERED_MS) stoppedBefore.delete(key);
	const key = keyOf(userId, replyId);
	const reply = running.get(key);
	if (!reply) {
		stoppedBefore.set(key, now);
		return;
	}
	reply.scope.cancel();
	await reply.ended;
}
