<script lang="ts">
	import { deviceStorage } from '$lib/device-storage';
	import { memoryTexts } from '$lib/i18n/memories-page';
	import { formatDate } from '$lib/i18n';
	import { browser } from '$app/environment';
	import { findSimilarPairs, type SimilarPair } from '$lib/memory/similar';
	import type { Memory } from '$lib/stores/memory.svelte';

	/**
	 * Memories that say nearly the same, for the user to sort out. Nothing is merged on its own: they choose
	 * which one stays, and forgetting the other works like everywhere else on this page, with an undo.
	 */
	let { memories, onForget }: { memories: Memory[]; onForget: (memory: Memory) => void } = $props();

	/** Pairs the user wants to keep as they are. IDs only, in this browser. */
	const KEPT_PAIRS_KEY = 'moonday_kept_pairs';

	function readKept(): string[] {
		if (!browser) return [];
		try {
			const kept: unknown = JSON.parse(deviceStorage.get(KEPT_PAIRS_KEY) ?? '[]');
			return Array.isArray(kept) ? kept.filter((key) => typeof key === 'string') : [];
		} catch {
			return [];
		}
	}

	let kept = $state<string[]>(readKept());
	let pairs = $state.raw<SimilarPair<Memory>[]>([]);
	// Comparing thousands of memories takes a moment, and the page is there first.
	$effect(() => {
		const known = memories;
		const settled = new Set(kept);
		const timer = setTimeout(() => (pairs = findSimilarPairs(known, settled)));
		return () => clearTimeout(timer);
	});

	function keepBoth({ key }: SimilarPair<Memory>) {
		kept = [...kept, key];
		deviceStorage.set(KEPT_PAIRS_KEY, JSON.stringify(kept));
	}
</script>

{#if pairs.length > 0}
	<section
		aria-labelledby="similar-memories"
		class="ambient-panel space-y-4 rounded-3xl p-5 shadow-xl md:p-6"
	>
		<div>
			<h2 id="similar-memories" class="text-sm font-bold text-soft-white">
				{pairs.length === 1 ? memoryTexts.memories.twoSimilar : memoryTexts.memories.someSimilar}
			</h2>
			<p class="mt-1 text-sm text-slate-gray">{memoryTexts.memories.keepBetter}</p>
		</div>
		<ul class="space-y-3">
			{#each pairs.slice(0, 3) as pair (pair.key)}
				<li class="rounded-2xl border border-slate-gray/15 p-4">
					<div class="grid gap-3 md:grid-cols-2">
						{#each [[pair.first, pair.second], [pair.second, pair.first]] as [memory, other] (memory.id)}
							<div class="flex flex-col justify-between gap-3">
								<div>
									<p class="text-sm font-semibold text-pale-silver">{memory.title}</p>
									<p class="mt-1 text-sm leading-relaxed text-pale-silver">{memory.content}</p>
									<p class="mt-1 text-xs text-slate-gray">
										{memoryTexts.memories.savedOn(formatDate(memory.createdAt))}
									</p>
								</div>
								<button
									type="button"
									onclick={() => onForget(other)}
									class="min-h-11 cursor-pointer self-start rounded-xl border border-cyan-glow/25 px-4 text-sm font-semibold text-cyan-ink transition-colors hover:bg-cyan-glow/10 md:min-h-9"
									aria-label={memoryTexts.memories.keepOnlyNamed(memory.title, memory.content)}
								>
									{memoryTexts.memories.keepOnly}
								</button>
							</div>
						{/each}
					</div>
					<button
						type="button"
						onclick={() => keepBoth(pair)}
						class="mt-3 min-h-11 cursor-pointer text-sm text-slate-gray underline underline-offset-4 hover:text-pale-silver md:min-h-9"
					>
						{memoryTexts.memories.keepBoth}
					</button>
				</li>
			{/each}
		</ul>
		{#if pairs.length > 3}
			<p class="text-xs text-slate-gray">{memoryTexts.memories.moreSimilar(pairs.length - 3)}</p>
		{/if}
	</section>
{/if}
