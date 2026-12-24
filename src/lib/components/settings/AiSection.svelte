<script lang="ts">
	import ProviderSelector from '$lib/components/ProviderSelector.svelte';
	import SettingsSection from './SettingsSection.svelte';

	let { open = $bindable(false) } = $props<{ open?: boolean }>();
</script>

<SettingsSection bind:open title="AI Inference Settings" surface="tinted">
	<p class="text-xs text-slate-gray font-sans">
		Choose who writes MOONDAY’s replies. What is sent to them is listed under Privacy.
	</p>
	<div class="pt-2">
		<ProviderSelector />
	</div>
</SettingsSection>
