<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import ProviderSelector from '$lib/components/ProviderSelector.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<SettingsSection bind:open title={settingsTexts.settings.aiTitle} surface="tinted">
	<p class="font-sans text-xs text-slate-gray">
		{settingsTexts.settings.aiIntro}
	</p>
	<div class="pt-2">
		<ProviderSelector answering={settingsStore.usually} />
	</div>
</SettingsSection>
