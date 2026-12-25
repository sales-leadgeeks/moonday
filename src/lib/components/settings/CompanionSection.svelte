<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import CharacterSelector from '$lib/components/CharacterSelector.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<SettingsSection bind:open title={settingsTexts.settings.companionTitle} surface="tinted">
	<p class="text-xs text-slate-gray">
		{settingsTexts.settings.companionIntro}
	</p>
	<div class="pt-2">
		<CharacterSelector />
	</div>
</SettingsSection>
