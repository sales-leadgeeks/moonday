<script lang="ts">
	import { formatDate, t } from '$lib/i18n';
	import { describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import { describeCounts } from '$lib/settings/backup';
	import { deleteStoredData } from '$lib/settings/privacy';
	import type { DataSection } from '$lib/types/backup';
	import type { Deletable, PrivacyReport } from '$lib/types/privacy';

	let {
		report,
		ondeleted
	}: {
		report: PrivacyReport;
		/** The server has deleted something; everything on screen may be out of date. */
		ondeleted: () => Promise<void>;
	} = $props();

	const KINDS: Array<{
		kind: Deletable;
		label: string;
		sections: DataSection[];
		detail: string;
		consequence: string;
	}> = [
		{
			kind: 'conversations',
			label: t.privacy.conversations,
			sections: ['conversations', 'messages'],
			detail: t.privacy.conversationsNote,
			consequence: t.privacy.conversationsKeep
		},
		{
			kind: 'memories',
			label: t.privacy.memories,
			sections: ['memories'],
			detail: t.privacy.memoriesNote,
			consequence: t.privacy.memoriesGone
		},
		{
			kind: 'moodLogs',
			label: t.sections.moodLogs,
			sections: ['moodLogs'],
			detail: t.privacy.moodsNote,
			consequence: t.privacy.moodsGone
		},
		{
			kind: 'journalEntries',
			label: t.privacy.journalEntries,
			sections: ['journalEntries'],
			detail: t.privacy.journalNote,
			consequence: t.privacy.journalKeep
		},
		{
			kind: 'reflections',
			label: t.privacy.reflections,
			sections: ['dailyReflections', 'weeklyReflections', 'dismissedPatterns'],
			detail: t.privacy.reflectionsNote,
			consequence: t.privacy.reflectionsKeep
		},
		{
			kind: 'characters',
			label: t.privacy.characters,
			sections: ['characters'],
			detail: t.privacy.charactersNote,
			consequence: t.characters.deleteDescription
		},
		{
			kind: 'profile',
			label: t.privacy.profile,
			sections: [],
			detail: t.privacy.profileNote,
			consequence: t.privacy.profileGone
		}
	];

	let chosen = $state.raw<(typeof KINDS)[number] | null>(null);
	let confirmOpen = $state(false);
	let deleting = $state<Deletable | null>(null);
	let status = $state<{ text: string; failed: boolean } | null>(null);

	const stored = (sections: DataSection[]) =>
		describeCounts(
			Object.fromEntries(sections.map((section) => [section, report.stored[section].count]))
		);
	/** Dates are text in this format, so the smallest is the oldest. */
	const since = (sections: DataSection[]) => {
		const [oldest] = sections
			.map((section) => report.stored[section].since)
			.filter((date) => date !== null)
			.sort();
		return oldest ? formatDate(oldest) : '';
	};
	const isEmpty = ({ kind, sections }: (typeof KINDS)[number]) =>
		kind === 'profile' ? !report.hasProfile : stored(sections) === '';

	async function remove() {
		if (!chosen || deleting) return;
		const { kind, label } = chosen;
		deleting = kind;
		status = null;
		try {
			await deleteStoredData([kind]);
			await ondeleted();
			status = { text: t.privacy.kindDeleted(label), failed: false };
		} catch (error) {
			// The request may have arrived even if the answer did not.
			await ondeleted().catch(() => {});
			status = {
				text: describeError(error, t.privacy.deleteUnclear),
				failed: true
			};
		} finally {
			deleting = null;
		}
	}
</script>

<ul class="divide-y divide-slate-gray/10">
	{#each KINDS as item (item.kind)}
		<li class="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
			<div class="min-w-0">
				<h3 class="text-sm font-semibold text-soft-white">{item.label}</h3>
				<p class="mt-0.5 text-xs text-slate-gray">{item.detail}</p>
				<p class="mt-1 text-xs text-pale-silver">
					{#if isEmpty(item)}
						{t.privacy.nothingStored}
					{:else if item.kind === 'profile'}
						{t.privacy.somethingStored}
					{:else}
						{t.privacy.storedSince(stored(item.sections), since(item.sections))}
					{/if}
				</p>
			</div>
			<button
				type="button"
				disabled={isEmpty(item) || deleting !== null}
				onclick={() => {
					chosen = item;
					confirmOpen = true;
				}}
				aria-label={t.privacy.deleteKind(item.label.toLowerCase())}
				class="min-h-11 shrink-0 cursor-pointer rounded-xl border border-soft-red/20 px-3 text-xs font-semibold text-soft-red transition-colors hover:bg-soft-red/10 disabled:cursor-default disabled:border-slate-gray/15 disabled:text-slate-gray disabled:hover:bg-transparent md:min-h-9"
			>
				{deleting === item.kind ? t.privacy.deleting : t.common.delete}
			</button>
		</li>
	{/each}
</ul>
<p
	role="status"
	class="text-xs {status ? '' : 'sr-only'} {status?.failed ? 'text-soft-red' : 'text-pale-silver'}"
>
	{status?.text ?? ''}
</p>

<Dialog
	bind:open={confirmOpen}
	title={t.privacy.deleteKindTitle(chosen?.label.toLowerCase() ?? '')}
	description={chosen
		? t.privacy.deleteKindDescription(
				chosen.sections.length ? stored(chosen.sections) : '',
				chosen.consequence
			)
		: undefined}
	variant="destructive"
	confirmLabel={t.privacy.deleteKind(chosen?.label.toLowerCase() ?? '')}
	onconfirm={remove}
/>
