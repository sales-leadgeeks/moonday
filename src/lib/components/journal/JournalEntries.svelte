<script lang="ts">
	import { journalTexts } from '$lib/i18n/journal-page';
	import Trouble from '$lib/components/Trouble.svelte';
	import Waiting from '$lib/components/Waiting.svelte';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { apiJson, describeError } from '$lib/api/client';
	import { formatDate, t } from '$lib/i18n';
	import { keptNames, recall } from '$lib/kept';
	import { supportFor } from '$lib/stores/support.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import type { JournalEntry } from '$lib/types/journal';
	import EntryList from './EntryList.svelte';

	/** What the user wrote for themselves: first what is not finished, then the newest. */
	const SHOWN_AT_ONCE = 10;

	/** As many as the server gives at once. */
	const AT_ONCE = 100;

	let unfinished = $state<JournalEntry[]>([]);
	let finished = $state<JournalEntry[]>([]);
	let phase = $state<'loading' | 'ready' | 'failed'>('loading');
	let shown = $state(SHOWN_AT_ONCE);
	let hasEarlier = $state(false);
	let isLoadingEarlier = $state(false);
	const drafts = $derived(unfinished.filter(({ id }) => !kept.some((words) => words.id === id)));

	onMount(() => {
		findKept();
		void load();
	});
	const entriesOf = (query: string) =>
		apiJson<JournalEntry[]>(`/api/journal/entries?limit=${AT_ONCE}&${query}`);
	async function load() {
		phase = 'loading';
		try {
			[unfinished, finished] = await Promise.all([
				entriesOf('drafts=true'),
				entriesOf('drafts=false')
			]);
			hasEarlier = finished.length === AT_ONCE;
			phase = 'ready';
		} catch {
			phase = 'failed';
		}
	}

	async function showMore() {
		if (finished.length >= shown + SHOWN_AT_ONCE || !hasEarlier) {
			shown += SHOWN_AT_ONCE;
			return;
		}
		isLoadingEarlier = true;
		try {
			// The last day may go on, so it comes once more.
			const earlier = await entriesOf(`drafts=false&to=${finished.at(-1)!.day}`);
			const added = earlier.filter(({ id }) => !finished.some((entry) => entry.id === id));
			finished = [...finished, ...added];
			hasEarlier = earlier.length === AT_ONCE && added.length > 0;
			shown += SHOWN_AT_ONCE;
		} catch (error) {
			uiStore.setNotice(describeError(error, journalTexts.journal.entriesNotLoaded), 'error');
		} finally {
			isLoadingEarlier = false;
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

	/** As in the list of conversations, words about danger are not held up to whoever comes by. */
	const isFitToShow = (text: string) => Boolean(text) && !supportFor(text);
	const beginning = ({ title, content, day }: JournalEntry) =>
		[title?.trim() ?? '', content.trim().slice(0, 80)].find(isFitToShow) ??
		formatDate(`${day}T00:00:00`);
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
						<span class="min-w-0 truncate">
							{isFitToShow(words.text) ? words.text : journalTexts.journal.notFinished}
						</span>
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
				onDeleted={(id) => (finished = finished.filter((entry) => entry.id !== id))}
			/>
		</div>
		{#if finished.length > shown || hasEarlier}
			<button
				type="button"
				onclick={showMore}
				disabled={isLoadingEarlier}
				class="mt-3 min-h-11 cursor-pointer rounded-xl border border-slate-gray/15 px-4 text-sm font-semibold text-pale-silver hover:border-cyan-glow/40 hover:text-soft-white"
			>
				{t.history.moreEntries}
			</button>
		{/if}
	{/if}
</section>
