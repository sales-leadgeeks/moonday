<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { MESSAGES } from '$lib/i18n';
	import Dialog from './Dialog.svelte';
	import SupportCard from './SupportCard.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';

	/** The support card the user asked for. Mounted once by the layout; `SupportLink.svelte` opens it. */
	afterNavigate(() => (uiStore.supportOpen = false));

	const about = $derived(
		uiStore.supportFor ?? {
			category: 'anyone' as const,
			language: settingsStore.supportLanguage
		}
	);
	const language = $derived(about.language);
	const texts = MESSAGES.support;
</script>

<Dialog bind:open={uiStore.supportOpen} role="dialog" title={texts.title[language]}>
	<SupportCard {...about} emergencyNumber={settingsStore.localEmergencyNumber || null} />
	{#snippet footer({ cancel })}
		<div class="flex justify-end">
			<button
				type="button"
				onclick={cancel}
				class="min-h-11 rounded-xl px-4 py-2 text-sm font-medium text-pale-silver transition-colors hover:bg-soft-white/5"
			>
				{texts.close[language]}
			</button>
		</div>
	{/snippet}
</Dialog>
