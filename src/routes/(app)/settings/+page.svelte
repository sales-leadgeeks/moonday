<script lang="ts">
	import { t } from '$lib/i18n';
	import { onMount } from 'svelte';
	import type { SignedInAccount } from '$lib/auth/session';
	import ProfileSection from '$lib/components/settings/ProfileSection.svelte';
	import CompanionSection from '$lib/components/settings/CompanionSection.svelte';
	import SafetySection from '$lib/components/settings/SafetySection.svelte';
	import AppearanceSection from '$lib/components/settings/AppearanceSection.svelte';
	import AiSection from '$lib/components/settings/AiSection.svelte';
	import VoiceSection from '$lib/components/settings/VoiceSection.svelte';
	import ContinuitySection from '$lib/components/settings/ContinuitySection.svelte';
	import MemorySection from '$lib/components/settings/MemorySection.svelte';
	import AccountSection from '$lib/components/settings/AccountSection.svelte';
	import PeopleSection from '$lib/components/settings/PeopleSection.svelte';
	import DataSection from '$lib/components/settings/DataSection.svelte';

	let { data, form } = $props<{
		data: { profile: unknown; account: SignedInAccount | null };
		form: { success?: boolean; error?: unknown; values?: unknown } | null;
	}>();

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
</script>

<svelte:head>
	<title>{t.app.navSettings} · MOONDAY</title>
</svelte:head>

<div class="w-full space-y-8">
	<!-- Page Header -->
	<div class="space-y-2">
		<p class="eyebrow">{t.settings.eyebrow}</p>
		<h1 class="font-display text-3xl font-extrabold tracking-tight text-soft-white">
			{t.settings.heading}
		</h1>
		<p class="text-sm text-slate-gray">
			{t.settings.intro}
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
	{#if data.account}
		<AccountSection bind:open={expandedSections.account} username={data.account.username} />
		{#if data.account.role === 'owner'}
			<PeopleSection bind:open={expandedSections.people} />
		{/if}
	{/if}
	<DataSection bind:open={expandedSections.data} />
</div>
