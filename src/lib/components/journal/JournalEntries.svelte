<script lang="ts">
	import { journalTexts } from '$lib/i18n/journal-page';
	import Trouble from '$lib/components/Trouble.svelte';
	import Waiting from '$lib/components/Waiting.svelte';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { apiJson } from '$lib/api/client';
	import { formatDate, t } from '$lib/i18n';
	import { keptNames, recall } from '$lib/kept';
	import type { JournalEntry } from '$lib/types/journal';
	import EntryList from './EntryList.svelte';

	/** What the user wrote for themselves: first what is not finished, then the newest. */
	const SHOWN_AT_ONCE = 10;

	let entries = $state<JournalEntry[]>([]);
	let phase = $state<'loading' | 'ready' | 'failed'>('loading');
	let shown = $state(SHOWN_AT_ONCE);
	const drafts = $derived(
		entries.filter(({ id, isDraft }) => isDraft && !kept.some((words) => words.id === id))
	);
	const finished = $derived(entries.filter(({ isDraft }) => !isDraft));

	onMount(() => {
		findKept();
		void load();
	});
	async function load() {
		phase = 'loading';
		try {
			entries = await apiJson<JournalEntry[]>('/api/journal/entries');
			phase = 'ready';
		} catch {
			phase = 'failed';
		}
	}

	/** What could not be saved, on this device only. */
	type Kept = { name: string; id: string; text: string };
	let kept = $state<Kept[]>([]);
	function findKept() {
		kept = keptNames('entry/').flatMap((name) => {
			const words = recall<{ fields?: { title?: string; content?: string } }>(name)?.fields;
			const text = words?.title?.trim() || words?.content?.trim().slice(0, 80);
			return text ? [{ name, id: name.slice('entry/'.length), text }] : [];
		});
	}

	const beginning = ({ title, content, day }: JournalEntry) =>
		title || content.trim().slice(0, 80) || formatDate(`${day}T00:00:00`);
</script>

{#if drafts.length + kept.length > 0}
	<section aria-labelledby="drafts-heading">
		<h2 id="drafts-heading" class="text-sm font-bold text-soft-white">
			{journalTexts.journal.notFinished}
		</h2>
		<ul class="mt-3 space-y-2">
			{#each kept as words (words.name)}
				<li>
					<a
						href={words.id === 'new'
							? resolve('/journal/write')
							: resolve(`/journal/write/${words.id}`)}
						class="flex min-h-11 flex-wrap items-center justify-between gap-x-3 rounded-2xl border border-dashed border-moon-yellow/40 px-4 py-2 text-sm text-pale-silver hover:border-moon-yellow/70 hover:text-soft-white"
					>
						<span class="min-w-0 truncate">{words.text}</span>
						<span class="text-xs text-slate-gray">{journalTexts.journal.onlyHere}</span>
					</a>
				</li>
			{/each}
			{#each drafts as draft (draft.id)}
				<li>
					<a
						href={resolve(`/journal/write/${draft.id}`)}
						class="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-dashed border-cyan-glow/30 px-4 py-2 text-sm text-pale-silver hover:border-cyan-glow/60 hover:text-soft-white"
					>
						<span class="truncate">{beginning(draft)}</span>
						<span class="shrink-0 text-xs text-slate-gray">
							{formatDate(`${draft.day}T00:00:00`)}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<section aria-labelledby="entries-heading">
	<h2 id="entries-heading" class="text-sm font-bold text-soft-white">
		{journalTexts.journal.yourEntries}
	</h2>
	{#if phase === 'failed'}
		<Trouble text={journalTexts.journal.entriesNotLoaded} onRetry={load} class="mt-3" />
	{:else if phase === 'loading'}
		<Waiting class="mt-3" />
	{:else if finished.length === 0}
		<p class="mt-3 text-sm text-slate-gray">{journalTexts.journal.noEntries}</p>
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
			>
				{t.history.moreEntries}
			</button>
		{/if}
	{/if}
</section>
