<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<SettingsSection
	bind:open
	title={settingsTexts.settings.memoryTitle}
	titleClass="text-pale-silver"
	bodyClass="pt-4 space-y-4"
>
	<div
		class="flex items-center justify-between gap-3 rounded-xl border border-slate-gray/10 bg-deep-navy/35 p-3"
	>
		<div>
			<p class="text-xs font-semibold text-pale-silver">{settingsTexts.settings.suggestMemories}</p>
			<p class="text-xs text-slate-gray">
				{settingsTexts.settings.suggestMemoriesNote}
			</p>
		</div>
		<button
			type="button"
			onclick={() => settingsStore.toggleMemoryExtraction()}
			aria-label={settingsTexts.settings.suggestMemories}
			aria-pressed={settingsStore.memoryExtractionEnabled}
			class="relative h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors after:absolute after:-inset-3 {settingsStore.memoryExtractionEnabled
				? 'bg-violet-glow'
				: 'bg-slate-gray/30'}"
		>
			<div
				class="h-4 w-4 rounded-full border border-cyan-glow/35 bg-deep-navy transition-transform"
				class:translate-x-4={settingsStore.memoryExtractionEnabled}
			></div>
		</button>
	</div>
</SettingsSection>
