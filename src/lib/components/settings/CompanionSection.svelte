<script lang="ts">
	import { t } from '$lib/i18n';
	import CharacterSelector from '$lib/components/CharacterSelector.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) } = $props<{ open?: boolean }>();
</script>

<SettingsSection bind:open title={t.settings.companionTitle} surface="tinted">
	<p class="text-xs text-slate-gray">
		{t.settings.companionIntro}
	</p>
	<div class="pt-2">
		<CharacterSelector />
	</div>
</SettingsSection>
