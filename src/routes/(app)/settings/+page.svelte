<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import type { PageProps } from './$types';
	import { t } from '$lib/i18n';
	import { afterNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import ProfileSection from '$lib/components/settings/ProfileSection.svelte';
	import CompanionSection from '$lib/components/settings/CompanionSection.svelte';
	import SafetySection from '$lib/components/settings/SafetySection.svelte';
	import AppearanceSection from '$lib/components/settings/AppearanceSection.svelte';
	import AiSection from '$lib/components/settings/AiSection.svelte';
	import VoiceSection from '$lib/components/settings/VoiceSection.svelte';
	import ContinuitySection from '$lib/components/settings/ContinuitySection.svelte';
	import MemorySection from '$lib/components/settings/MemorySection.svelte';
	import Trouble from '$lib/components/Trouble.svelte';
	import DataSection from '$lib/components/settings/DataSection.svelte';

	let { data, form }: PageProps = $props();

	let isSubmitting = $state(false);
	let expandedSections = $state({
		profile: true,
		companion: false,
		ai: false,
		voice: false,
		continuity: false,
		memory: false,
		safety: false,
		appearance: false,
		data: false,
		account: false,
		people: false
	});

	onMount(() => {
		if (window.matchMedia('(min-width: 768px)').matches) {
			expandedSections = {
				profile: true,
				companion: true,
				ai: true,
				voice: true,
				continuity: true,
				memory: true,
				safety: true,
				appearance: true,
				data: true,
				account: true,
				people: true
			};
		}
	});
	// The support card leads here, to set a number of one's own.
	afterNavigate(({ to }) => {
		if (to?.url.hash === '#safety') expandedSections.safety = true;
	});
</script>

{#snippet notLoaded()}
	<Trouble text={settingsTexts.settings.accountsNotLoaded} onRetry={() => location.reload()} />
{/snippet}

<svelte:head>
	<title>{t.app.navSettings} · MOONDAY</title>
</svelte:head>

<div class="w-full space-y-8">
	<!-- Page Header -->
	<div class="space-y-2">
		<p class="eyebrow">{settingsTexts.settings.eyebrow}</p>
		<h1 class="font-display text-3xl font-extrabold tracking-tight text-soft-white">
			{settingsTexts.settings.heading}
		</h1>
		<p class="text-sm text-slate-gray">
			{settingsTexts.settings.intro}
		</p>
	</div>

	<ProfileSection
		bind:open={expandedSections.profile}
		bind:isSubmitting
		profile={data.profile}
		{form}
	/>
	<CompanionSection bind:open={expandedSections.companion} />
	<SafetySection bind:open={expandedSections.safety} />
	<AppearanceSection bind:open={expandedSections.appearance} />
	<AiSection bind:open={expandedSections.ai} />
	<VoiceSection bind:open={expandedSections.voice} />
	<ContinuitySection bind:open={expandedSections.continuity} />
	<MemorySection bind:open={expandedSections.memory} />
	<!-- Only where people sign in, so that nobody else has to load it. -->
	{#if data.account}
		{#await import('$lib/components/settings/AccountSection.svelte') then { default: AccountSection }}
			<AccountSection bind:open={expandedSections.account} username={data.account.username} />
		{:catch}
			{@render notLoaded()}
		{/await}
		{#if data.account.role === 'owner'}
			{#await import('$lib/components/settings/PeopleSection.svelte') then { default: PeopleSection }}
				<PeopleSection bind:open={expandedSections.people} />
			{:catch}
				{@render notLoaded()}
			{/await}
		{/if}
	{/if}
	<DataSection bind:open={expandedSections.data} />
</div>
