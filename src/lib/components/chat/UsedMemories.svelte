<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import { ChevronRight } from 'lucide-svelte';
	import { chatStore } from '$lib/stores/chat.svelte';
	import type { UsedMemory } from '$lib/types/memory';

	/** Which memories the reply was given, why each came up, and a way to say that one did not belong. */
	const reason = ({ words }: UsedMemory) =>
		words.length > 0
			? `because you mentioned ${words
					.slice(0, 3)
					.map((word) => `“${word}”`)
					.join(', ')}`
			: 'because it is close to what you wrote';
</script>

<details
	class="group mb-4 max-w-2xl rounded-xl border border-cyan-glow/15 bg-cyan-glow/5 px-3 text-xs text-slate-gray"
>
	<summary
		class="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold text-pale-silver hover:text-soft-white md:min-h-9"
	>
		<ChevronRight size={14} aria-hidden="true" class="transition-transform group-open:rotate-90" />
		{chatStore.usedMemories.length === 1
			? 'One thing MOONDAY knows was used for this reply'
			: `${chatStore.usedMemories.length} things MOONDAY knows were used for this reply`}
	</summary>
	<ul class="divide-y divide-cyan-glow/10 pb-2">
		{#each chatStore.usedMemories as memory (memory.id)}
			<li class="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 py-1">
				<p class="min-w-0">
					<!-- The path is resolved; the rule cannot see through the appended query string. -->
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={resolveRoute('/memories') + '?focus=' + encodeURIComponent(memory.id)}
						class="font-semibold text-cyan-glow hover:text-soft-white hover:underline"
						>{memory.title}<span class="sr-only"> (edit or forget)</span></a
					>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
					<span>{reason(memory)}</span>
				</p>
				<button
					type="button"
					onclick={() => chatStore.markMemoryNotRelevant(memory.id)}
					aria-label={`Not relevant here: ${memory.title}`}
					class="min-h-11 shrink-0 cursor-pointer underline underline-offset-4 hover:text-soft-white md:min-h-7"
					>Not relevant here</button
				>
			</li>
		{/each}
	</ul>
</details>
