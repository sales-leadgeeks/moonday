<script lang="ts">
	import { page } from '$app/state';
	import EntryEditor from '$lib/components/journal/EntryEditor.svelte';
	import { t } from '$lib/i18n';

	let { data } = $props();
</script>

<svelte:head>
	<title>{t.journal.write} · MOONDAY</title>
</svelte:head>

<!-- Another entry, or a new one, is another editor. -->
{#key `${data.id} ${data.id ? '' : page.url.search}`}
	<EntryEditor id={data.id} start={data.start} />
{/key}
