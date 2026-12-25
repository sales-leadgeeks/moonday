<script lang="ts">
	import { CloudMoon } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { connection } from '$lib/connection.svelte';
	import { t } from '$lib/i18n';

	/** Something could not be loaded: what it was, and another try. Nothing of it is gone. */
	let {
		text,
		onRetry,
		class: className = ''
	}: {
		text: string;
		onRetry: () => void;
		class?: string;
	} = $props();

	/** Often it was the server, and nobody should have to ask for each part of a page by hand. */
	onMount(() => connection.onReturn(() => onRetry()));
</script>

<div
	role="alert"
	class="flex flex-wrap items-center gap-x-3 rounded-2xl border border-moon-yellow/20 bg-moon-yellow/6 py-1 pr-2 pl-4 text-sm text-pale-silver {className}"
>
	<CloudMoon size={18} class="shrink-0 text-moon-yellow" aria-hidden="true" />
	<p class="min-w-0 flex-1 basis-40 py-2">{text}</p>
	<button
		type="button"
		onclick={onRetry}
		class="min-h-11 cursor-pointer rounded-lg px-3 font-semibold text-soft-white underline underline-offset-4 hover:bg-soft-white/5"
	>
		{t.common.tryAgain}
	</button>
</div>
