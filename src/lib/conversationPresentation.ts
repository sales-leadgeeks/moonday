import { formatDate } from '$lib/i18n';
import { chatTexts } from '$lib/i18n/chat-page';
import type { ChatMessage, Conversation } from '$lib/stores/chat.svelte';

/**
 * `messages` as far as they reach to the end of the conversation; otherwise what the server said of it. The list stands open
 * next to whoever is in the room, so it does not repeat what `isDark`, here or for the server.
 */
export function conversationPreview(
	conversation: Conversation,
	messages: ChatMessage[] | undefined,
	isDark: (text: string) => boolean = () => false
) {
	const latest = [...(messages || [])]
		.reverse()
		.find((message) => message.role !== 'system' && message.content.trim());
	const words = latest?.content.trim().replace(/\s+/g, ' ');
	// A reply often says once more what it answers.
	const asked = messages?.findLast(({ role }) => role === 'user')?.content ?? '';
	if (words ? isDark(words) || isDark(asked) : conversation.isPreviewHidden)
		return chatTexts.conversationList.openToRead;
	return (
		words ||
		conversation.preview?.trim().replace(/\s+/g, ' ') ||
		conversation.summary ||
		chatTexts.conversationList.quietSpace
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
