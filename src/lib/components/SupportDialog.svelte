<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import Dialog from './Dialog.svelte';
	import SupportCard from './SupportCard.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';

	/** The support card the user asked for. Mounted once by the layout; `SupportLink.svelte` opens it. */
	afterNavigate(() => (uiStore.supportOpen = false));

	const language = $derived(settingsStore.responseLanguage === 'id' ? 'id' : 'en');
</script>

<Dialog
	bind:open={uiStore.supportOpen}
	role="dialog"
	title={language === 'id' ? 'Orang yang bisa membantu' : 'People who can help'}
>
	<SupportCard
		category="anyone"
		{language}
		emergencyNumber={settingsStore.localEmergencyNumber || null}
	/>
	{#snippet footer({ cancel })}
		<div class="flex justify-end">
			<button
				type="button"
				onclick={cancel}
				class="min-h-11 rounded-xl px-4 py-2 text-sm font-medium text-pale-silver transition-colors hover:bg-soft-white/5"
				>{language === 'id' ? 'Tutup' : 'Close'}</button
			>
		</div>
	{/snippet}
</Dialog>
