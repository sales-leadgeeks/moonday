import { formatDate, t } from '$lib/i18n';
import type { ChatMessage, Conversation } from '$lib/stores/chat.svelte';

/** `messages` as far as they reach to the end of the conversation; otherwise what the server said of it. */
export function conversationPreview(
	conversation: Conversation,
	messages: ChatMessage[] | undefined
) {
	const latest = [...(messages || [])]
		.reverse()
		.find((message) => message.role !== 'system' && message.content.trim());
	return (
		latest?.content.trim().replace(/\s+/g, ' ') ||
		conversation.preview?.trim().replace(/\s+/g, ' ') ||
		conversation.summary ||
		t.history.quietSpace
	);
}

export function formatConversationDate(value: string, now = new Date()) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return '';
	if (date.toDateString() === now.toDateString()) {
		return formatDate(date, { hour: '2-digit', minute: '2-digit' });
	}
	return formatDate(date, { month: 'short', day: 'numeric' });
}
