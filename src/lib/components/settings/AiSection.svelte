<script lang="ts">
	import { t } from '$lib/i18n';
	import ProviderSelector from '$lib/components/ProviderSelector.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<SettingsSection bind:open title={t.settings.aiTitle} surface="tinted">
	<p class="font-sans text-xs text-slate-gray">
		{t.settings.aiIntro}
	</p>
	<div class="pt-2">
		<ProviderSelector />
	</div>
</SettingsSection>
