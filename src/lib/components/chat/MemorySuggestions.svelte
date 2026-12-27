<script lang="ts">
	import { memoryTexts } from '$lib/i18n/memories-page';
	import { chatTexts } from '$lib/i18n/chat-page';
	import { t } from '$lib/i18n';
	import type { PendingMemory } from '$lib/chat/types';
	import { catchFocus } from '$lib/focus';
	import { chatStore } from '$lib/stores/chat.svelte';
	import { memoryStore } from '$lib/stores/memory.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { LOCAL_PROVIDER } from '$lib/config/provider-defaults';

	/**
	 * What MOONDAY would like to remember from the last message. A change to something it already knows shows
	 * both versions, because nothing is changed without the user seeing it.
	 */
	let { suggestions }: { suggestions: PendingMemory[] } = $props();

	let isSaving = $state(false);
	/** Only where an online service could answer another time. */
	const mayTravel = $derived(
		settingsStore.staysHere &&
			settingsStore.offer.providers.some(({ name }) => name !== LOCAL_PROVIDER)
	);

	/** `asNew` keeps the known memory and adds this one next to it. */
	async function save(memory: PendingMemory, options?: { asNew: boolean }) {
		if (isSaving) return;
		isSaving = true;
		const saved = await memoryStore.saveSuggestion(memory, options);
		if (saved) dismiss(memory);
		isSaving = false;
	}
	function dismiss(memory: PendingMemory) {
		chatStore.dismissPendingMemory(memory);
		void catchFocus('#memory-suggestions', '#chat-thread');
	}
</script>

<section
	aria-labelledby="memory-suggestions"
	class="mb-4 max-w-2xl rounded-xl border border-violet-glow/20 bg-violet-glow/6 p-3 text-xs text-slate-gray"
>
	<h2 id="memory-suggestions" tabindex="-1" class="font-semibold text-pale-silver">
		{chatTexts.chat.foundContext}
	</h2>
	<p class="mt-1">{chatTexts.chat.nothingWithoutYou}</p>
	{#if mayTravel}<p class="mt-1">{chatTexts.chat.memoriesTravel}</p>{/if}
	<ul class="mt-3 space-y-2">
		{#each suggestions as memory (memory)}
			<li
				class="flex flex-col gap-2 rounded-lg border border-slate-gray/10 bg-deep-navy/30 px-3 py-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3"
			>
				<div class="min-w-0">
					{#if memory.replaces}
						<p class="font-semibold text-pale-silver">{chatTexts.chat.hasThisChanged}</p>
						<dl class="mt-1 space-y-1">
							<div>
								<dt class="inline font-semibold">{chatTexts.chat.knownSoFar}</dt>
								<dd class="inline">{memory.replaces.content}</dd>
							</div>
							<div class="text-pale-silver">
								<dt class="inline font-semibold">{chatTexts.chat.fromNowOn}</dt>
								<dd class="inline">{memory.content}</dd>
							</div>
						</dl>
					{:else}
						{#if memory.type === 'open_thread'}
							<p>{chatTexts.chat.askLater}</p>
						{/if}
						<p class="font-semibold text-pale-silver">{memory.title}</p>
						<p class="mt-0.5">{memory.content}</p>
					{/if}
				</div>
				<div class="flex shrink-0 gap-3">
					<button
						type="button"
						onclick={() => save(memory)}
						aria-label={memory.replaces
							? chatTexts.chat.updateMemory(memory.replaces.title)
							: chatTexts.chat.saveMemory(memory.title)}
						class="min-h-11 cursor-pointer font-semibold text-cyan-ink hover:text-soft-white md:min-h-7"
					>
						{memory.replaces ? t.common.update : t.common.save}
					</button>
					{#if memory.replaces}
						<button
							type="button"
							onclick={() => save(memory, { asNew: true })}
							aria-label={chatTexts.chat.keepBothOf(memory.replaces.title, memory.title)}
							class="min-h-11 cursor-pointer text-pale-silver hover:text-soft-white md:min-h-7"
						>
							{memoryTexts.memories.keepBoth}
						</button>
					{/if}
					<button
						type="button"
						onclick={() => dismiss(memory)}
						aria-label={chatTexts.chat.notNowFor(memory.title)}
						class="min-h-11 cursor-pointer hover:text-pale-silver md:min-h-7"
					>
						{t.common.notNow}
					</button>
				</div>
			</li>
		{/each}
	</ul>
</section>
