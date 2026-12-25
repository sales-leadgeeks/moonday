<script lang="ts">
	import { memoryTexts } from '$lib/i18n/memories-page';
	import { tick } from 'svelte';
	import { formatDate, t } from '$lib/i18n';
	import { Check, Pencil, RotateCcw, Trash2 } from 'lucide-svelte';
	import { memoryTypeLabel } from '$lib/memory/labels';
	import { memoryStore, type Memory } from '$lib/stores/memory.svelte';
	import { isOngoingType } from '$lib/types/memory';
	import MemoryForm from './MemoryForm.svelte';

	/** One memory: read it, correct it, mark a goal as done, or forget it. */
	let {
		memory,
		isHighlighted = false,
		isEditing = $bindable(false),
		onForget
	}: {
		memory: Memory;
		isHighlighted?: boolean;
		isEditing?: boolean;
		onForget: () => void;
	} = $props();

	const isDone = $derived(Boolean(memory.completedAt));
	const actionClass =
		'inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-deep-navy/40 text-slate-gray transition-colors duration-300 cursor-pointer md:h-8 md:w-8';
	let editButton = $state<HTMLButtonElement | null>(null);
	async function stopEditing() {
		isEditing = false;
		await tick();
		editButton?.focus();
	}
	const date = (value: string) => formatDate(value);

	let showsAll = $state(false);
	let isCut = $state(false);
	/** Four lines are more or less text, depending on how wide the card is. */
	function watchLength(text: HTMLElement) {
		const observer = new ResizeObserver(() => {
			if (!showsAll) isCut = text.scrollHeight > text.clientHeight + 1;
		});
		observer.observe(text);
		return () => observer.disconnect();
	}
</script>

<div
	data-memory-id={memory.id}
	tabindex="-1"
	class="cinematic-card relative space-y-3 rounded-3xl p-5 transition-colors duration-300 hover:border-cyan-glow/20 focus:outline-none md:p-6 {isHighlighted
		? 'ring-2 ring-cyan-glow/40'
		: ''}"
>
	{#if isEditing}
		<MemoryForm
			initial={memory}
			saveLabel={t.common.saveChanges}
			onCancel={stopEditing}
			onSave={async (fields) => {
				const saved = await memoryStore.updateMemory(memory.id, fields);
				if (saved) await stopEditing();
				return saved;
			}}
		/>
	{:else}
		<div class="flex flex-wrap items-start justify-between gap-2">
			<span
				class="rounded-full border border-violet-glow/15 bg-violet-glow/10 px-2.5 py-0.5 text-xs font-bold tracking-wider text-violet-ink uppercase"
			>
				{memoryTypeLabel(memory.type)}
			</span>
			<div class="ml-auto flex items-center gap-1.5">
				<button
					bind:this={editButton}
					type="button"
					onclick={() => (isEditing = true)}
					class="{actionClass} hover:text-cyan-ink"
					aria-label={memoryTexts.memories.editNamed(memory.title)}
					title={memoryTexts.memories.edit}
				>
					<Pencil size={16} aria-hidden="true" />
				</button>
				<button
					type="button"
					onclick={onForget}
					class="{actionClass} hover:text-soft-red"
					aria-label={memoryTexts.memories.forgetNamed(memory.title)}
					title={memoryTexts.memories.forget}
				>
					<Trash2 size={16} aria-hidden="true" />
				</button>
			</div>
		</div>

		<h2 class="pr-10 text-sm font-bold text-soft-white">{memory.title}</h2>
		<p
			{@attach watchLength}
			class="text-sm leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line text-pale-silver {showsAll
				? ''
				: 'line-clamp-4'}"
		>
			{memory.content}
		</p>
		{#if isCut || showsAll}
			<button
				type="button"
				onclick={() => (showsAll = !showsAll)}
				aria-expanded={showsAll}
				aria-label={showsAll
					? memoryTexts.memories.showLessNamed(memory.title)
					: memoryTexts.memories.showAllNamed(memory.title)}
				class="min-h-11 cursor-pointer text-sm font-semibold text-cyan-ink underline underline-offset-4 hover:text-soft-white md:min-h-8"
			>
				{showsAll ? memoryTexts.memories.showLess : memoryTexts.memories.showAll}
			</button>
		{/if}

		{#if isOngoingType(memory.type)}
			<button
				type="button"
				onclick={() => memoryStore.setCompleted(memory.id, !isDone)}
				aria-label={isDone
					? memoryTexts.memories.openAgainNamed(memory.title)
					: memoryTexts.memories.markDoneNamed(memory.title)}
				class="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-sm font-semibold text-cyan-ink hover:text-soft-white md:min-h-8"
			>
				{#if isDone}
					<RotateCcw size={15} aria-hidden="true" /> {memoryTexts.memories.openAgain}
				{:else}
					<Check size={16} aria-hidden="true" /> {memoryTexts.memories.markDone}
				{/if}
			</button>
		{/if}

		<div
			class="flex flex-wrap items-center gap-2 border-t border-slate-gray/10 pt-3 text-xs tabular-nums"
		>
			<span class="rounded-md bg-violet-glow/10 px-2 py-1 text-violet-ink">
				{memoryTexts.memories.importance(memory.importance)}
			</span>
			<span class="rounded-md bg-cyan-glow/10 px-2 py-1 text-cyan-ink">
				{memoryTexts.memories.confidence(Math.round(memory.confidence * 100))}
			</span>
			<span class="ml-auto text-slate-gray">
				{memory.completedAt
					? memoryTexts.memories.doneOn(date(memory.completedAt))
					: memoryTexts.memories.savedOn(date(memory.createdAt))}
			</span>
		</div>
	{/if}
</div>
