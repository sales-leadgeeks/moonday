<script lang="ts">
	import { CloudOff } from 'lucide-svelte';
	import { page } from '$app/state';
	import { apiSend } from '$lib/api/client';
	import { connection } from '$lib/connection.svelte';
	import { t } from '$lib/i18n';
	import { uiStore } from '$lib/stores/ui.svelte';

	/** Says that the server cannot be reached, and looks for it until it is back. */
	const RETRY_MS = [2_000, 5_000, 10_000, 30_000];
	let isLooking = $state(false);
	/** Only these two pages keep what is being written. */
	const isKept = $derived(/^\/(?:chat|journal\/write)(?:\/|$)/.test(page.url.pathname));

	async function look() {
		if (isLooking) return;
		isLooking = true;
		// The request itself tells `connection` how it went.
		await apiSend('/api/health/live', {}).catch(() => {});
		isLooking = false;
	}

	$effect(() => {
		if (!connection.isLost) return;
		let attempt = 0;
		let timer: ReturnType<typeof setTimeout>;
		const again = () => {
			timer = setTimeout(
				() => void look().then(again),
				RETRY_MS[Math.min(attempt++, RETRY_MS.length - 1)]
			);
		};
		again();
		return () => clearTimeout(timer);
	});
</script>

<svelte:window ononline={() => connection.isLost && void look()} />

<!-- Always there, so that a screen reader notices when something is written into it. -->
<div role="status" class="shrink-0">
	{#if connection.isLost}
		<div
			class="flex flex-wrap items-center gap-x-3 border-b border-moon-yellow/25 bg-[color-mix(in_srgb,var(--color-moon-yellow)_12%,var(--color-surface))] px-4 text-[0.8125rem] text-soft-white sm:text-sm"
		>
			<CloudOff size={16} class="shrink-0 text-moon-yellow" aria-hidden="true" />
			<p class="min-w-0 flex-1 basis-36 py-1.5 leading-snug sm:py-2.5">
				{isKept && uiStore.keepsWords ? t.app.serverLostWriting : t.app.serverLost}
			</p>
			<button
				type="button"
				onclick={look}
				class="min-h-11 cursor-pointer font-semibold underline underline-offset-4"
			>
				{t.app.lookAgain}
			</button>
		</div>
	{/if}
</div>
