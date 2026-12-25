<script lang="ts">
	import { t } from '$lib/i18n';
	import { supportCardCopy } from '$lib/safety/copy';
	import type { Support } from '$lib/safety/support';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import SupportCard from './SupportCard.svelte';

	/** The support card next to something that is being written. Also says that it has appeared. */
	let { support, class: className = '' }: { support: Support | null; class?: string } = $props();

	const number = $derived(settingsStore.localEmergencyNumber || null);
	const title = $derived(
		support ? supportCardCopy(support.category, support.language, number).title : ''
	);
</script>

<!-- Always there, because a region that appears together with its text is not read out. -->
<div role="status" class="sr-only">{title && `${title}. ${t.support.shownHere}`}</div>
{#if support}
	<div class={className}>
		<SupportCard {...support} emergencyNumber={number} />
	</div>
{/if}
