<script lang="ts">
	import { onMount } from 'svelte';
	import { Check } from 'lucide-svelte';
	import { resolveRoute } from '$app/paths';
	import { apiJson } from '$lib/api/client';
	import { memoryStore, type Memory } from '$lib/stores/memory.svelte';

	/**
	 * A few goals and open threads on the home page. It appears only when there are any, counts nothing and
	 * asks for nothing: they are here to pick up, not to be behind with.
	 */
	const SHOWN = 3;
	let items = $state<Memory[]>([]);

	onMount(async () => {
		try {
			items = await apiJson<Memory[]>(`/api/memories?ongoing=true&limit=${SHOWN + 1}`);
		} catch {
			// The page is complete without it.
		}
	});

	async function complete(memory: Memory) {
		if (await memoryStore.setCompleted(memory.id, true)) {
			items = items.filter(({ id }) => id !== memory.id);
		}
	}
</script>

{#if items.length > 0}
	<section
		class="ambient-panel w-full rounded-[2rem] p-5 shadow-xl md:p-6"
		aria-labelledby="still-open"
	>
		<div class="flex flex-wrap items-baseline justify-between gap-2">
			<h2 id="still-open" class="font-display text-lg font-bold text-soft-white">Still open</h2>
			<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved; the query is appended -->
			<a
				href="{resolveRoute('/memories')}?show=ongoing"
				class="inline-flex min-h-11 items-center text-sm text-slate-gray underline underline-offset-4 hover:text-pale-silver md:min-h-0"
				>{items.length > SHOWN ? 'See all' : 'Change these'}</a
			>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</div>
		<ul class="mt-2 divide-y divide-slate-gray/10">
			{#each items.slice(0, SHOWN) as memory (memory.id)}
				<li class="flex items-center justify-between gap-3 py-1.5">
					<div class="min-w-0">
						<p class="truncate text-sm font-semibold text-pale-silver">{memory.title}</p>
						<p class="truncate text-xs text-slate-gray">{memory.content}</p>
					</div>
					<button
						type="button"
						onclick={() => complete(memory)}
						aria-label="Mark as done: {memory.title}"
						class="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-cyan-glow hover:text-soft-white md:min-h-9"
					>
						<Check size={16} aria-hidden="true" /> Done
					</button>
				</li>
			{/each}
		</ul>
	</section>
{/if}
