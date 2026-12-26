<script lang="ts">
	import Waiting from '$lib/components/Waiting.svelte';
	import { t } from '$lib/i18n';
	import { privacyTexts } from '$lib/i18n/privacy-page';
	import { onMount, type Snippet } from 'svelte';
	import { describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import DataFlows from '$lib/components/privacy/DataFlows.svelte';
	import EncryptedBackup from '$lib/components/privacy/EncryptedBackup.svelte';
	import ReadableExports from '$lib/components/privacy/ReadableExports.svelte';
	import RestoreBackup from '$lib/components/privacy/RestoreBackup.svelte';
	import StoredData from '$lib/components/privacy/StoredData.svelte';
	import { loadPrivacyReport } from '$lib/settings/privacy';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import type { PrivacyReport } from '$lib/types/privacy';

	let { data } = $props();
	/** A member's account goes with their data; the owner keeps the way in. */
	const isMember = $derived(data.account?.role === 'member');

	let report = $state.raw<PrivacyReport | null>(null);
	let loadError = $state<string | null>(null);
	let deleteOpen = $state(false);
	let isDeleting = $state(false);

	async function load() {
		loadError = null;
		try {
			report = await loadPrivacyReport();
		} catch (error) {
			loadError = describeError(error, t.privacy.unreachable);
		}
	}
	onMount(load);

	async function showChanges() {
		// Everything that MOONDAY shows, only for this.
		const { refreshAllStores } = await import('$lib/stores/refresh');
		await Promise.all([refreshAllStores(), load()]);
	}

	async function deleteEverything() {
		isDeleting = true;
		// Reloads the page once everything is gone.
		if (await settingsStore.clearAllData()) return;
		isDeleting = false;
		uiStore.setNotice(privacyTexts.page.deletionUnconfirmed, 'error');
		await load();
	}
</script>

{#snippet card(title: string, body: Snippet, intro?: string)}
	<section
		aria-label={title}
		class="space-y-4 rounded-3xl border border-border-subtle bg-surface-raised p-5 shadow-xl md:p-6"
	>
		<div class="space-y-1">
			<h2 class="text-base font-bold text-soft-white">{title}</h2>
			{#if intro}<p class="text-sm text-slate-gray">{intro}</p>{/if}
		</div>
		{@render body()}
	</section>
{/snippet}

{#snippet notLoaded()}
	{#if loadError}
		<div role="alert" class="space-y-3 text-sm text-pale-silver">
			<p>{loadError}</p>
			<button
				type="button"
				onclick={load}
				class="min-h-11 cursor-pointer rounded-xl border border-border-subtle px-4 text-xs font-semibold text-soft-white hover:border-violet-glow/50 md:min-h-9"
			>
				{t.common.tryAgain}
			</button>
		</div>
	{:else}
		<Waiting />
	{/if}
{/snippet}

{#snippet storedData()}
	{#if report}
		<StoredData {report} ondeleted={showChanges} />
	{:else}
		{@render notLoaded()}
	{/if}
{/snippet}

{#snippet dataFlows()}
	{#if report}
		<DataFlows services={report.services} />
	{:else}
		{@render notLoaded()}
	{/if}
{/snippet}

{#snippet protection()}
	<dl class="space-y-3 text-xs">
		<div>
			<dt class="text-sm font-semibold text-soft-white">{privacyTexts.page.encryptedTitle}</dt>
			<dd class="mt-0.5 text-slate-gray">
				{privacyTexts.page.encryptedNote}
			</dd>
		</div>
		<div>
			<dt class="text-sm font-semibold text-soft-white">{privacyTexts.page.readableTitle}</dt>
			<dd class="mt-0.5 text-slate-gray">
				{privacyTexts.page.readableDataNote}
			</dd>
		</div>
		<div>
			<dt class="text-sm font-semibold text-soft-white">{privacyTexts.page.browserTitle}</dt>
			<dd class="mt-0.5 text-slate-gray">
				{privacyTexts.page.browserNote}
			</dd>
		</div>
	</dl>
{/snippet}

{#snippet notKept()}
	<ul class="list-disc space-y-2 pl-4 text-xs text-slate-gray marker:text-violet-ink">
		<li>
			<span class="font-semibold text-pale-silver">{privacyTexts.page.mediaTitle}</span>
			{privacyTexts.page.mediaNote}
		</li>
		<li>
			<span class="font-semibold text-pale-silver">{privacyTexts.page.recordingsTitle}</span>
			{privacyTexts.page.recordingsNote}
		</li>
		<li>
			<span class="font-semibold text-pale-silver">{privacyTexts.page.linksTitle}</span>
			{privacyTexts.page.linksNote}
		</li>
		<li>
			<span class="font-semibold text-pale-silver">{privacyTexts.page.servicesTitle}</span>
			{privacyTexts.page.servicesNote}
		</li>
	</ul>
{/snippet}

{#snippet takeAway()}
	<ReadableExports />
	<EncryptedBackup />
{/snippet}

{#snippet bringBack()}
	<RestoreBackup onrestored={showChanges} />
{/snippet}

<svelte:head>
	<title>{privacyTexts.page.pageTitle}</title>
</svelte:head>

<div class="w-full space-y-6">
	<div class="space-y-2">
		<p class="eyebrow">{privacyTexts.page.eyebrow}</p>
		<h1 class="font-display text-2xl font-extrabold tracking-tight text-soft-white md:text-3xl">
			{t.privacy.heading}
		</h1>
		<p class="text-sm text-slate-gray">
			{privacyTexts.page.intro}
		</p>
	</div>

	{@render card(privacyTexts.page.keepsTitle, storedData, privacyTexts.page.keepsNote)}
	{@render card(privacyTexts.page.leavesTitle, dataFlows)}
	{@render card(privacyTexts.page.notKeptTitle, notKept)}
	{@render card(privacyTexts.page.protectionTitle, protection)}
	{@render card(privacyTexts.page.takeTitle, takeAway)}
	{@render card(privacyTexts.page.bringTitle, bringBack, privacyTexts.page.bringNote)}

	<section
		aria-label={privacyTexts.page.deleteEverything}
		class="space-y-4 rounded-3xl border border-soft-red/15 bg-soft-red/5 p-5 md:p-6"
	>
		<div class="space-y-1">
			<h2 class="text-base font-bold text-soft-red">{privacyTexts.page.deleteEverything}</h2>
			<p class="text-sm text-slate-gray">
				{privacyTexts.page.deleteEverythingNote(isMember)}
			</p>
		</div>
		<button
			type="button"
			disabled={isDeleting}
			onclick={() => (deleteOpen = true)}
			class="min-h-11 cursor-pointer rounded-xl border border-soft-red/30 bg-soft-red/5 px-4 text-xs font-semibold tracking-wide text-soft-red transition-colors hover:bg-soft-red/15 disabled:cursor-default disabled:opacity-60 md:min-h-9"
		>
			{isDeleting ? privacyTexts.page.deleting : privacyTexts.page.deleteEverything}
		</button>
	</section>
</div>

<Dialog
	bind:open={deleteOpen}
	title={privacyTexts.page.deleteEverythingTitle}
	description={privacyTexts.page.deleteEverythingDescription(isMember)}
	variant="destructive"
	confirmLabel={privacyTexts.page.deleteEverything}
	onconfirm={deleteEverything}
/>
