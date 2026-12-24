import { chatStore } from './chat.svelte';
import { memoryStore } from './memory.svelte';
import { moodStore } from './mood.svelte';
import { settingsStore } from './settings.svelte';

/** Loads everything again after the server's data was changed as a whole. Other open tabs follow. */
export async function refreshAllStores(): Promise<void> {
	chatStore.announceReset();
	await Promise.all([
		chatStore.reload(),
		memoryStore.loadMemories(),
		moodStore.load(),
		settingsStore.reloadPreferences()
	]);
}
