<script lang="ts">
	import { t } from '$lib/i18n';
	import ProviderSelector from '$lib/components/ProviderSelector.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) } = $props<{ open?: boolean }>();
</script>

<SettingsSection bind:open title={t.settings.aiTitle} surface="tinted">
	<p class="text-xs text-slate-gray font-sans">
		{t.settings.aiIntro}
	</p>
	<div class="pt-2">
		<ProviderSelector />
	</div>
</SettingsSection>
