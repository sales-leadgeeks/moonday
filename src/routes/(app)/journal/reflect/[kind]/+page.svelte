<script lang="ts">
	import GuidedReflection from '$lib/components/reflections/GuidedReflection.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>{data.guide.title} · MOONDAY</title>
</svelte:head>

{#key data.guide.kind}
	<GuidedReflection guide={data.guide} />
{/key}
