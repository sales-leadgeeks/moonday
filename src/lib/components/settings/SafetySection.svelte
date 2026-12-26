<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<SettingsSection bind:open id="safety" title={settingsTexts.settings.safetyTitle}>
	<label class="block text-xs text-slate-gray" for="local-emergency-number">
		{settingsTexts.settings.emergencyNumber}
	</label>
	<input
		id="local-emergency-number"
		type="text"
		inputmode="tel"
		maxlength="24"
		autocomplete="off"
		value={settingsStore.localEmergencyNumber}
		oninput={(event) =>
			settingsStore.setLocalEmergencyNumber((event.currentTarget as HTMLInputElement).value)}
		onblur={({ currentTarget }) => (currentTarget.value = settingsStore.localEmergencyNumber)}
		class="w-full rounded-xl border border-border-subtle bg-surface-raised p-3 text-sm text-soft-white transition-all focus:border-violet-glow focus:ring-2 focus:ring-violet-glow/50 focus:outline-none"
	/>
	<p class="text-xs text-slate-gray">
		{settingsTexts.settings.emergencyNumberNote}
	</p>
	<p class="text-xs text-slate-gray">
		{settingsTexts.settings.emergencyNumberUnset}
	</p>
	<a
		class="inline-block text-xs text-violet-ink underline underline-offset-2"
		href="https://findahelpline.com"
		target="_blank"
		rel="noopener noreferrer"
	>
		{settingsTexts.settings.findHelpline}
	</a>
</SettingsSection>
