<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { apiJson } from '$lib/api/client';
	import { formatDate, t } from '$lib/i18n';
	import type { JournalEntry } from '$lib/types/journal';
	import EntryList from './EntryList.svelte';

	/** What the user wrote for themselves: first what is not finished, then the newest. */
	const SHOWN_AT_ONCE = 10;

	let entries = $state<JournalEntry[]>([]);
	let phase = $state<'loading' | 'ready' | 'failed'>('loading');
	let shown = $state(SHOWN_AT_ONCE);
	const drafts = $derived(entries.filter(({ isDraft }) => isDraft));
	const finished = $derived(entries.filter(({ isDraft }) => !isDraft));

	onMount(load);
	async function load() {
		phase = 'loading';
		try {
			entries = await apiJson<JournalEntry[]>('/api/journal/entries');
			phase = 'ready';
		} catch {
			phase = 'failed';
		}
	}

	const beginning = ({ title, content, day }: JournalEntry) =>
		title || content.trim().slice(0, 80) || formatDate(`${day}T00:00:00`);
</script>

{#if drafts.length > 0}
	<section aria-labelledby="drafts-heading">
		<h2 id="drafts-heading" class="text-sm font-bold text-soft-white">{t.journal.notFinished}</h2>
		<ul class="mt-3 space-y-2">
			{#each drafts as draft (draft.id)}
				<li>
					<a
						href={resolve(`/journal/write/${draft.id}`)}
						class="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-dashed border-cyan-glow/30 px-4 py-2 text-sm text-pale-silver hover:border-cyan-glow/60 hover:text-soft-white"
					>
						<span class="truncate">{beginning(draft)}</span>
						<span class="shrink-0 text-xs text-slate-gray"
							>{formatDate(`${draft.day}T00:00:00`)}</span
						>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<section aria-labelledby="entries-heading">
	<h2 id="entries-heading" class="text-sm font-bold text-soft-white">{t.journal.yourEntries}</h2>
	{#if phase === 'failed'}
		<p role="alert" class="mt-3 text-sm text-pale-silver">
			{t.journal.entriesNotLoaded}
			<button
				type="button"
				onclick={load}
				class="min-h-11 cursor-pointer underline underline-offset-4 hover:text-soft-white"
				>{t.common.tryAgain}</button
			>
		</p>
	{:else if phase === 'ready' && finished.length === 0}
		<p class="mt-3 text-sm text-slate-gray">{t.journal.noEntries}</p>
	{:else}
		<div class="mt-3">
			<EntryList
				entries={finished.slice(0, shown)}
				onDeleted={(id) => (entries = entries.filter((entry) => entry.id !== id))}
			/>
		</div>
		{#if finished.length > shown}
			<button
				type="button"
				onclick={() => (shown += SHOWN_AT_ONCE)}
				class="mt-3 min-h-11 cursor-pointer rounded-xl border border-slate-gray/15 px-4 text-sm font-semibold text-pale-silver hover:border-cyan-glow/40 hover:text-soft-white"
				>{t.journal.moreEntries}</button
			>
		{/if}
	{/if}
</section>
