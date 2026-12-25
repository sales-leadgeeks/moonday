<script lang="ts">
	import { MESSAGES } from '$lib/i18n';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';

	/**
	 * Opens the support card on request (`SupportDialog.svelte`). No check notices everything, so the way to
	 * people who can help must not depend on one.
	 */
	let { class: className = '' }: { class?: string } = $props();

	const language = $derived(settingsStore.supportLanguage);
</script>

<button
	type="button"
	lang={language}
	aria-haspopup="dialog"
	onclick={() => (uiStore.supportOpen = true)}
	class="cursor-pointer underline underline-offset-4 transition-colors {className}"
>
	{MESSAGES.support.needAPerson[language]}
</button>
