<script lang="ts">
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';

	/**
	 * Opens the support card on request (`SupportDialog.svelte`). No check notices everything, so the way to
	 * people who can help must not depend on one.
	 */
	let { class: className = '' }: { class?: string } = $props();

	const isIndonesian = $derived(settingsStore.responseLanguage === 'id');
</script>

<button
	type="button"
	lang={isIndonesian ? 'id' : 'en'}
	aria-haspopup="dialog"
	onclick={() => (uiStore.supportOpen = true)}
	class="cursor-pointer underline underline-offset-4 transition-colors {className}"
	>{isIndonesian ? 'Butuh bantuan orang lain sekarang?' : 'Need a person right now?'}</button
>
