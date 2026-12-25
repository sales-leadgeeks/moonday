<script lang="ts">
	import { t } from '$lib/i18n';
	import { browser } from '$app/environment';
	import { afterNavigate } from '$app/navigation';
	import EntryEditor from '$lib/components/journal/EntryEditor.svelte';

	let { data } = $props();
	/**
	 * Every way here is another editor. A new entry gets its address while it is being written, without a navigation,
	 * so "Write" from there leads to an address that looks the same and has to be empty.
	 */
	let visit = $state(0);
	let isHere = false;
	afterNavigate(() => {
		if (isHere) visit++;
		isHere = true;
	});
	/** For SvelteKit an entry that got its address that way is still the page without one; the browser knows. */
	const idHere = () =>
		data.id ??
		(browser && /\/journal\/write\/([0-9a-f-]{36})$/.exec(window.location.pathname)?.[1]) ??
		null;
</script>

<svelte:head>
	<title>{t.common.writeInJournal} · MOONDAY</title>
</svelte:head>

{#key visit}
	<EntryEditor id={idHere() || null} start={data.start} />
{/key}
