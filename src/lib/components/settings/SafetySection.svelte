<script lang="ts">
	import { t } from '$lib/i18n';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<SettingsSection bind:open id="safety" title={t.settings.safetyTitle}>
	<label class="block text-xs text-slate-gray" for="local-emergency-number">
		{t.settings.emergencyNumber}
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
		class="w-full rounded-xl border border-border-subtle bg-surface-raised p-3 text-sm text-soft-white transition-all focus:border-violet-glow focus:ring-2 focus:ring-violet-glow/50 focus:outline-none"
	/>
	<p class="text-xs text-slate-gray">
		{t.settings.emergencyNumberNote}
	</p>
	<p class="text-xs text-slate-gray">
		{t.settings.emergencyNumberUnset}
	</p>
	<a
		class="inline-block text-xs text-violet-glow underline underline-offset-2"
		href="https://findahelpline.com"
		target="_blank"
		rel="noopener noreferrer"
	>
		{t.settings.findHelpline}
	</a>
</SettingsSection>
