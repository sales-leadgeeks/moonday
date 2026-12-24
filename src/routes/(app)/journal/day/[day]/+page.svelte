<script lang="ts">
	import DayView from '$lib/components/journal/DayView.svelte';
	import { formatDate } from '$lib/i18n';

	let { data } = $props();
</script>

<svelte:head>
	<title>{formatDate(`${data.day}T00:00:00`, { dateStyle: 'long' })} · MOONDAY</title>
</svelte:head>

{#key data.day}
	<DayView day={data.day} />
{/key}
