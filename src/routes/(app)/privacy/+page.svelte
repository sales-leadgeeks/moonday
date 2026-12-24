<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import DataFlows from '$lib/components/privacy/DataFlows.svelte';
	import EncryptedBackup from '$lib/components/privacy/EncryptedBackup.svelte';
	import ReadableExports from '$lib/components/privacy/ReadableExports.svelte';
	import RestoreBackup from '$lib/components/privacy/RestoreBackup.svelte';
	import StoredData from '$lib/components/privacy/StoredData.svelte';
	import { loadPrivacyReport } from '$lib/settings/privacy';
	import { refreshAllStores } from '$lib/stores/refresh';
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
			loadError = describeError(error, 'MOONDAY could not be reached.');
		}
	}
	onMount(load);

	async function showChanges() {
		await Promise.all([refreshAllStores(), load()]);
	}

	async function deleteEverything() {
		isDeleting = true;
		// Reloads the page once everything is gone.
		if (await settingsStore.clearAllData()) return;
		isDeleting = false;
		uiStore.setNotice(
			'MOONDAY did not confirm that your data was deleted. Check below what is still there, then try again.',
			'error'
		);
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
				>Try again</button
			>
		</div>
	{:else}
		<p class="text-sm text-slate-gray">Looking…</p>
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
			<dt class="text-sm font-semibold text-soft-white">Encrypted in the database</dt>
			<dd class="mt-0.5 text-slate-gray">
				What is written in words: messages, titles, recaps, memories, check-in notes, journal
				entries, reflections, and the name, bio and occupation in your profile. The key is in this
				server’s settings, not in the database.
			</dd>
		</div>
		<div>
			<dt class="text-sm font-semibold text-soft-white">Readable in the database</dt>
			<dd class="mt-0.5 text-slate-gray">
				Dates, mood names and scores, memory categories, how you rated replies, which service wrote
				them, how you like to be spoken to, your check-in preferences with the local emergency
				number, and a numeric index that lets MOONDAY find memories by meaning. Someone with the
				database could learn something about you from these.
			</dd>
		</div>
		<div>
			<dt class="text-sm font-semibold text-soft-white">In this browser</dt>
			<dd class="mt-0.5 text-slate-gray">
				Your appearance, voice, AI and check-in settings, and which similar memories you decided to
				keep (as numbers, not words). Never your messages, memories, journal or check-ins.
			</dd>
		</div>
	</dl>
{/snippet}

{#snippet notKept()}
	<ul class="list-disc space-y-2 pl-4 text-xs text-slate-gray marker:text-violet-glow">
		<li>
			<span class="font-semibold text-pale-silver">Photos, videos and audio</span> are used for one reply
			and never saved. A reply can mention what was in them, and replies are saved.
		</li>
		<li>
			<span class="font-semibold text-pale-silver">Voice recordings</span> are dropped as soon as they
			are text. The text is yours to edit or discard before you send it.
		</li>
		<li>
			<span class="font-semibold text-pale-silver">Shared links and files</span> are read for one reply.
			MOONDAY does not suggest memories from them.
		</li>
		<li>
			<span class="font-semibold text-pale-silver">How the services performed</span> is noted for 90 days:
			which one was asked, how long it took and whether it worked. Nothing you wrote.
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
	<title>Privacy · MOONDAY</title>
</svelte:head>

<div class="w-full space-y-6">
	<div class="space-y-2">
		<p class="eyebrow">Yours alone</p>
		<h1 class="font-display text-2xl font-extrabold tracking-tight text-soft-white md:text-3xl">
			Privacy and your data
		</h1>
		<p class="text-sm text-slate-gray">
			What MOONDAY keeps, who else sees it, and how to take it with you or make it disappear.
		</p>
	</div>

	{@render card(
		'What MOONDAY keeps',
		storedData,
		'Until you delete it. Nothing expires on its own.'
	)}
	{@render card('What leaves this machine', dataFlows)}
	{@render card('What is not kept', notKept)}
	{@render card('How it is protected', protection)}
	{@render card('Take it with you', takeAway)}
	{@render card(
		'Bring it back',
		bringBack,
		'Restore a JSON or encrypted backup made by this or another MOONDAY.'
	)}

	<section
		aria-label="Delete everything"
		class="space-y-4 rounded-3xl border border-soft-red/15 bg-soft-red/5 p-5 md:p-6"
	>
		<div class="space-y-1">
			<h2 class="text-base font-bold text-soft-red">Delete everything</h2>
			<p class="text-sm text-slate-gray">
				{isMember
					? 'All of the above, this browser’s settings and your account. You can only sign in again if the owner makes you a new one.'
					: 'All of the above and this browser’s settings. MOONDAY starts over as if you had never met.'}
				Backups you downloaded are yours to delete.
			</p>
		</div>
		<button
			type="button"
			disabled={isDeleting}
			onclick={() => (deleteOpen = true)}
			class="min-h-11 cursor-pointer rounded-xl border border-soft-red/30 bg-soft-red/5 px-4 text-xs font-semibold tracking-wide text-soft-red transition-colors hover:bg-soft-red/15 disabled:cursor-default disabled:opacity-60 md:min-h-9"
			>{isDeleting ? 'Deleting…' : 'Delete everything'}</button
		>
	</section>
</div>

<Dialog
	bind:open={deleteOpen}
	title="Delete everything MOONDAY knows about you?"
	description="Conversations, memories, check-ins, reflections, your profile{isMember
		? ', your account'
		: ''} and this browser’s settings. It cannot be undone, except from a backup you have downloaded."
	variant="destructive"
	confirmLabel="Delete everything"
	onconfirm={deleteEverything}
/>
