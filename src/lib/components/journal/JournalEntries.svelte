<script lang="ts">
	import { formatDate, t } from '$lib/i18n';
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { Trash2 } from 'lucide-svelte';
	import { apiJson, apiSend, describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import type { JournalEntry } from '$lib/types/journal';

	/** What the user wrote for themselves, newest first. */
	let entries = $state<JournalEntry[]>([]);
	let phase = $state<'loading' | 'ready' | 'failed'>('loading');
	let toDelete = $state<JournalEntry | null>(null);
	let confirmOpen = $state(false);

	onMount(load);
	async function load() {
		phase = 'loading';
		try {
			entries = await apiJson<JournalEntry[]>('/api/journal/entries');
			phase = 'ready';
			await showWanted();
		} catch {
			phase = 'failed';
		}
	}

	/** `/journal?entry=<id>` comes from the search. */
	async function showWanted() {
		const wanted = page.url.searchParams.get('entry');
		if (!wanted) return;
		await tick();
		const entry = document.querySelector<HTMLElement>(`[data-entry-id="${CSS.escape(wanted)}"]`);
		if (!entry) return uiStore.setNotice(t.journal.entryGone, 'error');
		entry.scrollIntoView({ block: 'center' });
		entry.focus({ preventScroll: true });
	}

	async function remove() {
		const entry = toDelete;
		if (!entry) return;
		try {
			await apiSend('/api/journal/entries', { method: 'DELETE', body: { id: entry.id } });
			entries = entries.filter(({ id }) => id !== entry.id);
		} catch (error) {
			uiStore.setNotice(describeError(error, t.journal.entryNotDeleted), 'error');
		}
	}

	const formatDay = (day: string) =>
		formatDate(`${day}T00:00:00`, {
			weekday: 'long',
			month: 'short',
			day: 'numeric'
		});
</script>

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
	{:else if phase === 'ready' && entries.length === 0}
		<p class="mt-3 text-sm text-slate-gray">
			{t.journal.noEntries}
		</p>
	{:else}
		<ul class="mt-3 space-y-3">
			{#each entries as entry (entry.id)}
				<li
					data-entry-id={entry.id}
					tabindex="-1"
					class="rounded-3xl border border-slate-gray/10 bg-soft-dark-blue/70 p-5"
				>
					<div class="flex items-start justify-between gap-3">
						<div>
							<p class="text-xs font-bold text-violet-glow tabular-nums">{formatDay(entry.day)}</p>
							{#if entry.title}
								<h3 class="mt-1 text-base font-bold text-soft-white">{entry.title}</h3>
							{/if}
						</div>
						<button
							type="button"
							onclick={() => {
								toDelete = entry;
								confirmOpen = true;
							}}
							aria-label={t.journal.deleteEntryNamed(entry.title ?? formatDay(entry.day))}
							class="icon-button shrink-0 text-slate-gray hover:text-soft-red"
						>
							<Trash2 size={16} aria-hidden="true" />
						</button>
					</div>
					<p class="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-pale-silver">
						{entry.content}
					</p>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<Dialog
	bind:open={confirmOpen}
	title={t.journal.deleteEntryTitle}
	description={t.journal.deleteEntryNote}
	variant="destructive"
	confirmLabel={t.common.delete}
	onconfirm={remove}
/>
