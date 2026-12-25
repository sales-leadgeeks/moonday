<script lang="ts">
	import { journalTexts } from '$lib/i18n/journal-page';
	import { apiSend, describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import { t } from '$lib/i18n';
	import { uiStore } from '$lib/stores/ui.svelte';
	import type { JournalEntry } from '$lib/types/journal';
	import EntryCard from './EntryCard.svelte';

	/** Entries that can be opened and deleted. The list belongs to whoever shows it. */
	let {
		entries,
		onDeleted,
		showDay = true
	}: { entries: JournalEntry[]; onDeleted: (id: string) => void; showDay?: boolean } = $props();

	let toDelete = $state.raw<JournalEntry | null>(null);
	let confirmOpen = $state(false);

	async function remove() {
		const entry = toDelete;
		if (!entry) return;
		try {
			await apiSend('/api/journal/entries', { method: 'DELETE', body: { id: entry.id } });
			onDeleted(entry.id);
		} catch (error) {
			uiStore.setNotice(describeError(error, journalTexts.journal.entryNotDeleted), 'error');
		}
	}
</script>

<ul class="space-y-3">
	{#each entries as entry (entry.id)}
		<li>
			<EntryCard
				{entry}
				{showDay}
				onDelete={(chosen) => {
					toDelete = chosen;
					confirmOpen = true;
				}}
			/>
		</li>
	{/each}
</ul>

<Dialog
	bind:open={confirmOpen}
	title={journalTexts.journal.deleteEntryTitle}
	description={journalTexts.journal.deleteEntryNote}
	variant="destructive"
	confirmLabel={t.common.delete}
	onconfirm={remove}
/>
