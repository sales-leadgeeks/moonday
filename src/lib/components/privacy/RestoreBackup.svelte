<script lang="ts">
	import { sectionTexts } from '$lib/i18n/sections-page';
	import { formatList } from '$lib/i18n';
	import { privacyTexts } from '$lib/i18n/privacy-page';
	import { describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import {
		describeCounts,
		openBackupFile,
		restoreBackup,
		type BackupFile
	} from '$lib/settings/backup';
	import {
		DATA_SECTIONS,
		type DataSection,
		type RestoreMode,
		type RestoreReport
	} from '$lib/types/backup';
	import PasswordField from '$lib/components/PasswordField.svelte';

	let { onrestored }: { onrestored: () => Promise<void> } = $props();

	const MODES: Array<{ value: RestoreMode; label: string; detail: string }> = [
		{
			value: 'merge',
			label: privacyTexts.page.merge,
			detail: privacyTexts.page.mergeNote
		},
		{
			value: 'replace',
			label: privacyTexts.page.replace,
			detail: privacyTexts.page.replaceNote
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

	const describe = (report: RestoreReport, count: 'added' | 'removed' | 'different') =>
		describeCounts(
			Object.fromEntries(DATA_SECTIONS.map((section) => [section, report.sections[section][count]]))
		);
	const nothingToDo = $derived(
		preview !== null &&
			mode === 'merge' &&
			preview.profile.length === 0 &&
			describe(preview, 'added') === ''
	);
	/** What the file has and this restore does not bring back. Replacing leaves nothing. */
	const leftDifferent = (report: RestoreReport) => {
		const what = describe(report, 'different');
		return what && privacyTexts.page.leftDifferent(what);
	};
	const announcement = $derived(
		result ??
			(preview &&
				(leftDifferent(preview) || (nothingToDo ? privacyTexts.page.nothingToAdd : ''))) ??
			''
	);
	/** The last column says what matters for the chosen way of restoring. */
	const lastColumn = $derived(
		mode === 'merge'
			? {
					label: privacyTexts.page.alreadyHere,
					of: (section: DataSection) => preview!.sections[section].kept
				}
			: {
					label: privacyTexts.page.removed,
					of: (section: DataSection) => preview!.sections[section].removed
				}
	);

	/** A preview only speaks for the choices it was made with. */
	function forgetPreview() {
		preview = null;
		error = null;
		result = null;
	}

	async function chooseFile(event: Event & { currentTarget: HTMLInputElement }) {
		const { currentTarget: field } = event;
		const [chosen] = field.files ?? [];
		// Or the same file, chosen once more, would change nothing.
		field.value = '';
		forgetPreview();
		file = null;
		passphrase = '';
		if (!chosen) return;
		try {
			file = await openBackupFile(chosen);
		} catch (reason) {
			error = describeError(reason, privacyTexts.page.fileUnreadable);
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
			const left = leftDifferent(report);
			result = added
				? `${privacyTexts.page.restored(added)} ${left}`
				: left || privacyTexts.page.nothingRestored;
		} catch (reason) {
			error = describeError(reason, privacyTexts.page.restoreUnclear);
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
			{file ? privacyTexts.page.chooseAnother : privacyTexts.page.chooseFile}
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
				label={privacyTexts.page.thisPassphrase}
				onEnter={() => passphrase && !preview && void run('preview')}
				disabled={busy !== null}
			/>
		{/if}

		<fieldset class="space-y-2" disabled={busy !== null}>
			<legend class="mb-2 text-xs font-semibold text-pale-silver">
				{privacyTexts.page.howToRestore}
			</legend>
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
					<caption class="sr-only">{privacyTexts.page.previewCaption}</caption>
					<thead class="bg-deep-navy/35 align-bottom text-slate-gray">
						<tr>
							<th scope="col" class="px-2 py-2 font-semibold sm:px-3">{privacyTexts.page.kind}</th>
							<th scope="col" class="px-2 py-2 text-right font-semibold sm:px-3">
								{privacyTexts.page.inFile}
							</th>
							<th scope="col" class="px-2 py-2 text-right font-semibold sm:px-3">
								{privacyTexts.page.added}
							</th>
							<th scope="col" class="px-2 py-2 text-right font-semibold sm:px-3">
								{lastColumn.label}
							</th>
						</tr>
					</thead>
					<tbody>
						{#each DATA_SECTIONS as section (section)}
							<tr class="border-t border-slate-gray/10">
								<th scope="row" class="px-2 py-2 font-medium sm:px-3">
									{sectionTexts.sections[section]}
								</th>
								<td class="px-2 py-2 text-right tabular-nums sm:px-3">
									{preview.sections[section].inBackup}
								</td>
								<td class="px-2 py-2 text-right tabular-nums sm:px-3">
									{preview.sections[section].added}
								</td>
								<td class="px-2 py-2 text-right tabular-nums sm:px-3">{lastColumn.of(section)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			{#if preview.profile.length > 0}
				<p class="text-xs text-pale-silver">
					{privacyTexts.page.profileChanges(
						formatList(
							preview.profile.map((part) => privacyTexts.profileParts[part]),
							'and'
						)
					)}
				</p>
			{/if}
			{#if preview.emergencyNumber !== null}
				<p class="text-xs font-semibold text-moon-yellow">
					{preview.emergencyNumber
						? privacyTexts.page.newEmergencyNumber(preview.emergencyNumber)
						: privacyTexts.page.noEmergencyNumber}
				</p>
			{/if}
			{#if preview.unreadable > 0}
				<p class="text-xs text-pale-silver">
					{privacyTexts.page.unreadableEntries(preview.unreadable)}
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
				>
					{busy === 'restore' ? privacyTexts.page.restoring : privacyTexts.page.restoreThis}
				</button>
			{:else if !preview}
				<button
					type="button"
					disabled={busy !== null || (file.encrypted && !passphrase)}
					onclick={() => run('preview')}
					class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold tracking-wide text-soft-white transition-all hover:border-violet-glow/50 disabled:cursor-default disabled:opacity-60 md:min-h-9"
				>
					{busy === 'preview' ? privacyTexts.page.readingFile : privacyTexts.page.previewIt}
				</button>
				<p class="text-xs text-slate-gray">{privacyTexts.page.nothingYet}</p>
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
	title={privacyTexts.page.replaceTitle}
	description={preview && describe(preview, 'removed')
		? privacyTexts.page.replaceDescription(describe(preview, 'removed'))
		: privacyTexts.page.replaceEmpty}
	variant="destructive"
	confirmLabel={privacyTexts.page.replace}
	onconfirm={() => run('restore')}
/>
