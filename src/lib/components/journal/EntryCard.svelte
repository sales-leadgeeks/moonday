<script lang="ts">
	import { resolve } from '$app/paths';
	import { MessageCircle, Pencil, Trash2 } from 'lucide-svelte';
	import { emotionDisplay, isEmotionLabel } from '$lib/emotion/palette';
	import { formatDate, t } from '$lib/i18n';
	import type { JournalEntry } from '$lib/types/journal';

	/** Something the user wrote for themselves, with what it belongs to. */
	let {
		entry,
		onDelete,
		showDay = true
	}: { entry: JournalEntry; onDelete: (entry: JournalEntry) => void; showDay?: boolean } = $props();

	const day = $derived(
		formatDate(`${entry.day}T00:00:00`, { weekday: 'long', month: 'short', day: 'numeric' })
	);
	const name = $derived(entry.title ?? day);
</script>

<article
	data-focus-id={entry.id}
	tabindex="-1"
	class="rounded-3xl border border-slate-gray/10 bg-soft-dark-blue/70 p-5 focus:outline-2 focus:outline-cyan-glow/60"
>
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			{#if showDay}
				<a
					href={resolve(`/journal/day/${entry.day}`)}
					class="text-xs font-bold text-violet-glow tabular-nums underline-offset-4 hover:underline"
				>
					{day}
				</a>
			{/if}
			{#if entry.isDraft}
				<p class="text-xs font-semibold text-cyan-glow">{t.journal.notFinished}</p>
			{/if}
			{#if entry.title}
				<h3 class="mt-1 text-base font-bold break-words text-soft-white">{entry.title}</h3>
			{/if}
		</div>
		<div class="flex shrink-0">
			<a
				href={resolve(`/journal/write/${entry.id}`)}
				aria-label={t.journal.editEntryNamed(name)}
				class="icon-button inline-flex h-11 w-11 items-center justify-center text-slate-gray hover:text-cyan-glow"
			>
				<Pencil size={16} aria-hidden="true" />
			</a>
			<button
				type="button"
				onclick={() => onDelete(entry)}
				aria-label={t.journal.deleteEntryNamed(name)}
				class="icon-button inline-flex h-11 w-11 items-center justify-center text-slate-gray hover:text-soft-red"
			>
				<Trash2 size={16} aria-hidden="true" />
			</button>
		</div>
	</div>
	<p class="mt-2 text-sm leading-relaxed break-words whitespace-pre-wrap text-pale-silver">
		{entry.content}
	</p>
	{#if entry.mood || entry.conversation}
		<ul class="mt-3 flex flex-wrap gap-2 text-xs text-slate-gray">
			{#if entry.mood}
				<li class="rounded-full border border-slate-gray/15 px-2.5 py-1">
					{t.journal.feltThen(
						isEmotionLabel(entry.mood.label)
							? emotionDisplay(entry.mood.label).toLowerCase()
							: entry.mood.label
					)}
				</li>
			{/if}
			{#if entry.conversation}
				<li>
					<a
						href={resolve(`/chat?conversation=${entry.conversation.id}`)}
						class="flex items-center gap-1.5 rounded-full border border-slate-gray/15 px-2.5 py-1 hover:border-cyan-glow/40 hover:text-soft-white"
					>
						<MessageCircle size={12} aria-hidden="true" />
						{entry.conversation.title ?? t.palette.conversation}
					</a>
				</li>
			{/if}
		</ul>
	{/if}
</article>
