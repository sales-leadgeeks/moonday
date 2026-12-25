<script lang="ts">
	import { sectionTexts } from '$lib/i18n/sections-page';
	import { formatDate, t } from '$lib/i18n';
	import { characterTexts } from '$lib/i18n/character-page';
	import { privacyTexts } from '$lib/i18n/privacy-page';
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
			label: privacyTexts.page.conversations,
			sections: ['conversations', 'messages'],
			detail: privacyTexts.page.conversationsNote,
			consequence: privacyTexts.page.conversationsKeep
		},
		{
			kind: 'memories',
			label: privacyTexts.page.memories,
			sections: ['memories'],
			detail: privacyTexts.page.memoriesNote,
			consequence: privacyTexts.page.memoriesGone
		},
		{
			kind: 'moodLogs',
			label: sectionTexts.sections.moodLogs,
			sections: ['moodLogs'],
			detail: privacyTexts.page.moodsNote,
			consequence: privacyTexts.page.moodsGone
		},
		{
			kind: 'journalEntries',
			label: privacyTexts.page.journalEntries,
			sections: ['journalEntries'],
			detail: privacyTexts.page.journalNote,
			consequence: privacyTexts.page.journalKeep
		},
		{
			kind: 'reflections',
			label: privacyTexts.page.reflections,
			sections: ['dailyReflections', 'weeklyReflections', 'dismissedPatterns'],
			detail: privacyTexts.page.reflectionsNote,
			consequence: privacyTexts.page.reflectionsKeep
		},
		{
			kind: 'characters',
			label: privacyTexts.page.characters,
			sections: ['characters'],
			detail: privacyTexts.page.charactersNote,
			consequence: characterTexts.characters.deleteDescription
		},
		{
			kind: 'profile',
			label: privacyTexts.page.profile,
			sections: [],
			detail: privacyTexts.page.profileNote,
			consequence: privacyTexts.page.profileGone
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
			status = { text: privacyTexts.page.kindDeleted(label), failed: false };
		} catch (error) {
			// The request may have arrived even if the answer did not.
			await ondeleted().catch(() => {});
			status = {
				text: describeError(error, privacyTexts.page.deleteUnclear),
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
						{privacyTexts.page.nothingStored}
					{:else if item.kind === 'profile'}
						{privacyTexts.page.somethingStored}
					{:else}
						{privacyTexts.page.storedSince(stored(item.sections), since(item.sections))}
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
				aria-label={privacyTexts.page.deleteKind(item.label.toLowerCase())}
				class="min-h-11 shrink-0 cursor-pointer rounded-xl border border-soft-red/20 px-3 text-xs font-semibold text-soft-red transition-colors hover:bg-soft-red/10 disabled:cursor-default disabled:border-slate-gray/15 disabled:text-slate-gray disabled:hover:bg-transparent md:min-h-9"
			>
				{deleting === item.kind ? privacyTexts.page.deleting : t.common.delete}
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
	title={privacyTexts.page.deleteKindTitle(chosen?.label.toLowerCase() ?? '')}
	description={chosen
		? privacyTexts.page.deleteKindDescription(
				chosen.sections.length ? stored(chosen.sections) : '',
				chosen.consequence
			)
		: undefined}
	variant="destructive"
	confirmLabel={privacyTexts.page.deleteKind(chosen?.label.toLowerCase() ?? '')}
	onconfirm={remove}
/>
