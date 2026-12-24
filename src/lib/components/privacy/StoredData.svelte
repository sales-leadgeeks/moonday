<script lang="ts">
	import { describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import { describeCounts } from '$lib/settings/backup';
	import { deleteStoredData } from '$lib/settings/privacy';
	import type { DataSection } from '$lib/types/backup';
	import type { Deletable, PrivacyReport } from '$lib/types/privacy';

	let { report, ondeleted } = $props<{
		report: PrivacyReport;
		/** The server has deleted something; everything on screen may be out of date. */
		ondeleted: () => Promise<void>;
	}>();

	const KINDS: Array<{
		kind: Deletable;
		label: string;
		sections: DataSection[];
		detail: string;
		consequence: string;
	}> = [
		{
			kind: 'conversations',
			label: 'Conversations',
			sections: ['conversations', 'messages'],
			detail: 'What you and MOONDAY wrote, and how you rated replies.',
			consequence: 'Memories you approved stay.'
		},
		{
			kind: 'memories',
			label: 'Memories',
			sections: ['memories'],
			detail: 'Only what you approved or wrote yourself.',
			consequence: 'MOONDAY will no longer recall any of them.'
		},
		{
			kind: 'moodLogs',
			label: 'Check-ins',
			sections: ['moodLogs'],
			detail: 'Your moods, energy, stress and notes.',
			consequence: 'Your mood timeline starts over.'
		},
		{
			kind: 'journalEntries',
			label: 'Journal entries',
			sections: ['journalEntries'],
			detail: 'What you wrote for yourself, drafts included.',
			consequence: 'The check-ins and conversations they point to stay.'
		},
		{
			kind: 'reflections',
			label: 'Reflections',
			sections: ['dailyReflections', 'weeklyReflections', 'dismissedPatterns'],
			detail:
				'Daily and weekly summaries, with your corrections, and which patterns you said were not you.',
			consequence: 'The conversations and check-ins behind them stay.'
		},
		{
			kind: 'characters',
			label: 'Your characters',
			sections: ['characters'],
			detail: 'The companions you made yourself.',
			consequence: 'Conversations with them stay and go on with Friendly MOONDAY.'
		},
		{
			kind: 'profile',
			label: 'Profile',
			sections: [],
			detail: 'Your name, bio, occupation, how you like to be spoken to, and check-in preferences.',
			consequence: 'MOONDAY will not know your name or your local emergency number.'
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
		return oldest ? new Date(oldest).toLocaleDateString(undefined, { dateStyle: 'medium' }) : null;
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
			status = { text: `${label} deleted.`, failed: false };
		} catch (error) {
			// The request may have arrived even if the answer did not.
			await ondeleted().catch(() => {});
			status = {
				text: describeError(
					error,
					'MOONDAY did not answer, so this may or may not have worked. What is still there is shown above.'
				),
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
						Nothing stored
					{:else if item.kind === 'profile'}
						Something stored
					{:else}
						{stored(item.sections)}, since {since(item.sections)}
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
				aria-label="Delete {item.label.toLowerCase()}"
				class="min-h-11 shrink-0 cursor-pointer rounded-xl border border-soft-red/20 px-3 text-xs font-semibold text-soft-red transition-colors hover:bg-soft-red/10 disabled:cursor-default disabled:border-slate-gray/15 disabled:text-slate-gray disabled:hover:bg-transparent md:min-h-9"
				>{deleting === item.kind ? 'Deleting…' : 'Delete'}</button
			>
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
	title="Delete your {chosen?.label.toLowerCase()}?"
	description={chosen
		? `${chosen.sections.length ? `This removes ${stored(chosen.sections)}. ` : ''}${chosen.consequence} It cannot be undone, except from a backup.`
		: undefined}
	variant="destructive"
	confirmLabel="Delete {chosen?.label.toLowerCase()}"
	onconfirm={remove}
/>
