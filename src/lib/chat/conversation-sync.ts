/**
 * Keeps conversations consistent between open tabs. Only IDs travel over the channel: the other tab
 * reads the content from the server, so no message text passes through the browser's shared state.
 */
const CHANNEL = 'moonday-conversations';

type SyncMessage = { type: 'changed' | 'deleted'; id: string } | { type: 'reset' };

export interface ConversationSync {
	announceChange(id: string): void;
	announceDeletion(id: string): void;
	/** All conversations may be different now. */
	announceReset(): void;
	close(): void;
}

function isSyncMessage(data: unknown): data is SyncMessage {
	const message = data as { type?: unknown; id?: unknown } | null;
	if (message?.type === 'reset') return true;
	return (
		typeof message?.id === 'string' && (message.type === 'changed' || message.type === 'deleted')
	);
}

export function createConversationSync(handlers: {
	changed: (id: string) => void;
	deleted: (id: string) => void;
	reset: () => void;
}): ConversationSync | null {
	if (typeof BroadcastChannel === 'undefined') return null;
	const channel = new BroadcastChannel(CHANNEL);
	channel.onmessage = ({ data }: MessageEvent<unknown>) => {
		if (!isSyncMessage(data)) return;
		if (data.type === 'reset') handlers.reset();
		else handlers[data.type](data.id);
	};
	const post = (message: SyncMessage) => channel.postMessage(message);
	return {
		announceChange: (id) => post({ type: 'changed', id }),
		announceDeletion: (id) => post({ type: 'deleted', id }),
		announceReset: () => post({ type: 'reset' }),
		close: () => channel.close()
	};
}
