<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { t } from '$lib/i18n';
	import { continuityWords } from '$lib/chat/continuity';
	import { memoryStore } from '$lib/stores/memory.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import type { DailyContinuity } from '$lib/types/continuity';

	/** One optional opening for a new day, from something the user agreed to. */
	let {
		continuity,
		onSend,
		onDismiss
	}: {
		continuity: DailyContinuity;
		onSend: (text: string) => unknown;
		onDismiss: () => void;
	} = $props();

	const words = $derived(continuityWords(continuity));
	const memoryId = $derived('memoryId' in continuity ? continuity.memoryId : null);
	const buttonClass =
		'min-h-11 cursor-pointer rounded-lg border border-slate-gray/15 px-3 text-pale-silver hover:border-cyan-glow/50 md:min-h-8';

	async function complete(id: string) {
		if (!(await memoryStore.setCompleted(id, true))) return;
		uiStore.setNotice(chatTexts.chat.threadDone);
		onDismiss();
	}
</script>

<section
	aria-labelledby="daily-continuity"
	class="dark-section mx-auto mb-4 max-w-lg rounded-2xl p-4 text-center"
>
	<h2 id="daily-continuity" class="text-xs font-semibold text-pale-silver">
		{chatTexts.chat.newDay}
	</h2>
	<p class="mt-1 text-xs text-slate-gray">{words.prompt}</p>
	<div class="mt-3 flex flex-wrap justify-center gap-2 text-xs">
		<button type="button" onclick={() => onSend(words.reply)} class={buttonClass}>
			{t.common.continue}
		</button>
		{#if memoryId}
			<button type="button" onclick={() => complete(memoryId)} class={buttonClass}>
				{chatTexts.chat.thatIsDone}
			</button>
		{:else}
			<button
				type="button"
				onclick={() => onSend(chatTexts.chat.reflectOnYesterday)}
				class={buttonClass}
			>
				{chatTexts.chat.reflect}
			</button>
		{/if}
		<button
			type="button"
			onclick={onDismiss}
			class="min-h-11 cursor-pointer rounded-lg px-3 text-slate-gray hover:text-pale-silver md:min-h-8"
		>
			{chatTexts.chat.startFresh}
		</button>
	</div>
</section>
