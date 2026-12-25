import { chatStore } from '$lib/stores/chat.svelte';
import { settingsStore } from '$lib/stores/settings.svelte';
import { dictation } from '$lib/voice/dictation.svelte';
import { speech } from '$lib/voice/speech.svelte';

/**
 * Speaks a completed assistant reply when voice output is on. Must be called
 * during component initialisation because it registers an `$effect`.
 */
export function createVoicePlayback() {
	// Turning it off also ends what is being read.
	$effect(() => {
		if (!settingsStore.voiceOutputEnabled) speech.stop();
	});

	// Speak only a completed assistant response. Streaming first adds an empty shell, so counting
	// messages would otherwise attempt synthesis before any text has arrived.
	let voiceConversationId = $state<string | null>(null);
	let lastSpokenAssistantId = $state<string | null>(null);
	$effect(() => {
		const messages = chatStore.activeMessages;
		const activeConv = chatStore.activeConversation;
		const latestAssistant = [...messages].reverse().find((message) => message.role === 'assistant');

		// Establish a baseline after server hydration or conversation switching. Old history must not
		// suddenly be read aloud when the user opens a chat.
		if (voiceConversationId !== activeConv?.id) {
			voiceConversationId = activeConv?.id || null;
			lastSpokenAssistantId = latestAssistant?.id || null;
			return;
		}

		if (
			latestAssistant?.persisted &&
			latestAssistant.content.trim() &&
			latestAssistant.id !== lastSpokenAssistantId &&
			!chatStore.isThinkingHere &&
			!chatStore.isStreamingHere &&
			settingsStore.voiceOutputEnabled
		) {
			lastSpokenAssistantId = latestAssistant.id;
			// Whoever is speaking just now is not talked over.
			if (dictation.state !== 'idle') return;
			void speech.speak(latestAssistant.content, {
				isAutomatic: true,
				subject: latestAssistant.id
			});
		}
	});
}
