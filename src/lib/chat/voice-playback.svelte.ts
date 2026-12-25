import { untrack } from 'svelte';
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

	// Only what this page has seen being written is read aloud, and only once: never the last reply of a conversation that
	// is opened, or one that another tab has asked for.
	let considered = untrack(() => chatStore.justAnswered);
	$effect(() => {
		const id = chatStore.justAnswered;
		if (!id || id === considered || chatStore.isThinkingHere || chatStore.isStreamingHere) return;
		considered = id;
		// Whoever has gone somewhere else does not hear it from there, nor when they come back.
		const reply = untrack(() => chatStore.activeMessages.find((message) => message.id === id));
		if (!reply?.content.trim() || !settingsStore.voiceOutputEnabled) return;
		// Whoever is speaking just now is not talked over.
		if (dictation.state !== 'idle') return;
		void speech.speak(reply.content, { isAutomatic: true, subject: id });
	});
}
