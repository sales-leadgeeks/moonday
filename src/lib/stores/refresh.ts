import { reloadOtherTabs } from '$lib/tabs';
import { chatStore } from './chat.svelte';
import { memoryStore } from './memory.svelte';
import { moodStore } from './mood.svelte';
import { settingsStore } from './settings.svelte';

/** Loads everything again after the server's data was changed as a whole, here and in other tabs. */
export async function refreshAllStores(): Promise<void> {
	await Promise.all([
		settingsStore.reloadPreferences(),
		chatStore.reload(),
		memoryStore.loadMemories(),
		moodStore.load()
	]);
	reloadOtherTabs();
}
