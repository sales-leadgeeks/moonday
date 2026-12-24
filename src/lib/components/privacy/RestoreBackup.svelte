<script lang="ts">
	import { describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import {
		describeCounts,
		openBackupFile,
		restoreBackup,
		SECTION_LABELS,
		type BackupFile
	} from '$lib/settings/backup';
	import {
		DATA_SECTIONS,
		type DataSection,
		type RestoreMode,
		type RestoreReport
	} from '$lib/types/backup';
	import PasswordField from '$lib/components/PasswordField.svelte';

	let { onrestored } = $props<{ onrestored: () => Promise<void> }>();

	const MODES: Array<{ value: RestoreMode; label: string; detail: string }> = [
		{
			value: 'merge',
			label: 'Add what is missing',
			detail: 'Everything you have now stays as it is.'
		},
		{
			value: 'replace',
			label: 'Replace everything',
			detail: 'What you have now is removed first. You end up with the backup and nothing else.'
		}
	];

	let file = $state.raw<BackupFile | null>(null);
	let passphrase = $state('');
	let mode = $state<RestoreMode>('merge');
	let preview = $state.raw<RestoreReport | null>(null);
	let busy = $state<'preview' | 'restore' | null>(null);
	let error = $state<string | null>(null);
	let result = $state<string | null>(null);
	let confirmOpen = $state(false);

	const describe = (report: RestoreReport, count: 'added' | 'removed') =>
		describeCounts(
			Object.fromEntries(DATA_SECTIONS.map((section) => [section, report.sections[section][count]]))
		);
	const nothingToDo = $derived(
		preview !== null && mode === 'merge' && describe(preview, 'added') === ''
	);
	const announcement = $derived(
		result ?? (nothingToDo ? 'You already have everything in this backup.' : '')
	);
	/** The last column says what matters for the chosen way of restoring. */
	const lastColumn = $derived(
		mode === 'merge'
			? { label: 'Already here', of: (section: DataSection) => preview!.sections[section].kept }
			: { label: 'Removed', of: (section: DataSection) => preview!.sections[section].removed }
	);

	/** A preview only speaks for the choices it was made with. */
	function forgetPreview() {
		preview = null;
		error = null;
		result = null;
	}

	async function chooseFile(event: Event & { currentTarget: HTMLInputElement }) {
		const [chosen] = event.currentTarget.files ?? [];
		forgetPreview();
		file = null;
		passphrase = '';
		if (!chosen) return;
		try {
			file = await openBackupFile(chosen);
		} catch (reason) {
			error = describeError(reason, 'This file could not be read.');
		}
	}

	async function run(step: 'preview' | 'restore') {
		if (!file || busy) return;
		busy = step;
		error = null;
		try {
			const report = await restoreBackup(file, { mode, passphrase, preview: step === 'preview' });
			if (step === 'preview') {
				preview = report;
				return;
			}
			const added = describe(report, 'added');
			await onrestored();
			file = null;
			preview = null;
			passphrase = '';
			result = added ? `Restored ${added}.` : 'Your data already had everything in this backup.';
		} catch (reason) {
			error = describeError(
				reason,
				'MOONDAY could not be reached. Check that it is running, then preview again to see where things stand.'
			);
		} finally {
			busy = null;
		}
	}
</script>

<div class="space-y-4">
	<div>
		<label
			class="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-cyan-glow hover:border-violet-glow/50 md:min-h-9"
		>
			{file ? 'Choose another file' : 'Choose a backup file'}
			<input
				type="file"
				accept=".json,application/json"
				class="sr-only"
				disabled={busy !== null}
				onchange={chooseFile}
			/>
		</label>
		{#if file}
			<p class="mt-2 text-xs break-all text-pale-silver">{file.name}</p>
		{/if}
	</div>

	{#if file}
		{#if file.encrypted}
			<PasswordField
				bind:value={() => passphrase, (value) => ((passphrase = value), forgetPreview())}
				label="Passphrase of this backup"
				disabled={busy !== null}
			/>
		{/if}

		<fieldset class="space-y-2" disabled={busy !== null}>
			<legend class="mb-2 text-xs font-semibold text-pale-silver">How to restore</legend>
			{#each MODES as option (option.value)}
				<label
					class="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-gray/10 bg-deep-navy/35 p-3 has-checked:border-violet-glow/50"
				>
					<input
						type="radio"
						name="restore-mode"
						value={option.value}
						checked={mode === option.value}
						onchange={() => ((mode = option.value), forgetPreview())}
						class="mt-0.5 h-4 w-4 shrink-0 accent-violet-glow"
					/>
					<span>
						<span class="block text-xs font-semibold text-soft-white">{option.label}</span>
						<span class="block text-xs text-slate-gray">{option.detail}</span>
					</span>
				</label>
			{/each}
		</fieldset>

		{#if preview}
			<div class="overflow-x-auto rounded-xl border border-slate-gray/10">
				<table class="w-full text-left text-xs text-pale-silver">
					<caption class="sr-only">What restoring this file would do</caption>
					<thead class="whitespace-nowrap bg-deep-navy/35 text-slate-gray">
						<tr>
							<th scope="col" class="px-3 py-2 font-semibold">Kind</th>
							<th scope="col" class="px-3 py-2 text-right font-semibold">In file</th>
							<th scope="col" class="px-3 py-2 text-right font-semibold">Added</th>
							<th scope="col" class="px-3 py-2 text-right font-semibold">{lastColumn.label}</th>
						</tr>
					</thead>
					<tbody>
						{#each DATA_SECTIONS as section (section)}
							<tr class="border-t border-slate-gray/10">
								<th scope="row" class="px-3 py-2 font-medium">{SECTION_LABELS[section]}</th>
								<td class="px-3 py-2 text-right tabular-nums"
									>{preview.sections[section].inBackup}</td
								>
								<td class="px-3 py-2 text-right tabular-nums">{preview.sections[section].added}</td>
								<td class="px-3 py-2 text-right tabular-nums">{lastColumn.of(section)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			{#if preview.unreadable > 0}
				<p class="text-xs text-pale-silver">
					{preview.unreadable}
					{preview.unreadable === 1 ? 'entry was' : 'entries were'} already unreadable when this backup
					was made.
				</p>
			{/if}
		{/if}

		<div class="flex flex-wrap items-center gap-3">
			{#if preview && !nothingToDo}
				<button
					type="button"
					disabled={busy !== null}
					onclick={() => (mode === 'replace' ? (confirmOpen = true) : run('restore'))}
					class="min-h-11 cursor-pointer rounded-xl px-4 text-xs font-semibold tracking-wide transition-colors disabled:cursor-default disabled:opacity-60 md:min-h-9 {mode ===
					'replace'
						? 'border border-soft-red/40 bg-soft-red/10 text-soft-red hover:bg-soft-red/20'
						: 'bg-cyan-glow/90 text-deep-navy hover:bg-cyan-glow'}"
					>{busy === 'restore' ? 'Restoring…' : 'Restore this backup'}</button
				>
			{:else if !preview}
				<button
					type="button"
					disabled={busy !== null || (file.encrypted && !passphrase)}
					onclick={() => run('preview')}
					class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 disabled:cursor-default disabled:opacity-60 md:min-h-9"
					>{busy === 'preview' ? 'Reading the file…' : 'Preview'}</button
				>
				<p class="text-xs text-slate-gray">Nothing changes until you confirm.</p>
			{/if}
		</div>
	{/if}

	{#if error}
		<p role="alert" class="text-xs text-soft-red">{error}</p>
	{/if}
	<p role="status" class="text-xs text-pale-silver {announcement ? '' : 'sr-only'}">
		{announcement}
	</p>
</div>

<Dialog
	bind:open={confirmOpen}
	title="Replace everything with this backup?"
	description={preview && describe(preview, 'removed')
		? `This removes ${describe(preview, 'removed')}, then restores the backup. It cannot be undone.`
		: 'This restores the backup over an empty MOONDAY.'}
	variant="destructive"
	confirmLabel="Replace everything"
	onconfirm={() => run('restore')}
/>
