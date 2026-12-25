<script lang="ts">
	import { journalTexts } from '$lib/i18n/journal-page';
	import Trouble from '$lib/components/Trouble.svelte';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { PenLine } from 'lucide-svelte';
	import { apiJson } from '$lib/api/client';
	import Calendar from '$lib/components/journal/Calendar.svelte';
	import JournalEntries from '$lib/components/journal/JournalEntries.svelte';
	import MoodTrend from '$lib/components/journal/MoodTrend.svelte';
	import PatternInsights from '$lib/components/journal/PatternInsights.svelte';
	import ReflectionCard from '$lib/components/journal/ReflectionCard.svelte';
	import WeeklyCard from '$lib/components/journal/WeeklyCard.svelte';
	import GuideList from '$lib/components/reflections/GuideList.svelte';
	import { formatDate, t } from '$lib/i18n';
	import { today as theDay } from '$lib/time/today.svelte';
	import type { DailyReflection } from '$lib/types/journal';

	/** Only the browser knows which day it is where the user is. */
	let isHere = $state(false);
	const today = $derived(isHere ? theDay.day : '');
	const SHOWN_REFLECTIONS = 3;

	/** The newest daily reflections; all of them are in the calendar. `null` until they are here. */
	let reflections = $state.raw<DailyReflection[] | null>(null);
	let reflectionsFailed = $state(false);

	onMount(() => {
		isHere = true;
		void loadReflections();
	});
	async function loadReflections() {
		reflectionsFailed = false;
		try {
			reflections = await apiJson<DailyReflection[]>('/api/reflections');
		} catch {
			reflectionsFailed = true;
		}
	}
</script>

<svelte:head>
	<title>{t.app.navJournal} · MOONDAY</title>
</svelte:head>

<div class="space-y-8">
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div class="space-y-2">
			<p class="eyebrow">{t.app.navJournal}</p>
			<h1 class="font-display text-2xl font-extrabold tracking-tight text-soft-white md:text-3xl">
				{journalTexts.journal.heading}
			</h1>
			<p class="text-sm text-slate-gray">{journalTexts.journal.intro}</p>
		</div>
		<div class="flex flex-wrap gap-2">
			<a
				href={resolve('/journal/write')}
				class="flex min-h-11 items-center gap-2 rounded-xl bg-cyan-glow px-4 text-sm font-bold text-deep-navy transition-colors hover:bg-cyan-glow/90"
			>
				<PenLine size={16} aria-hidden="true" />
				{t.common.writeInJournal}
			</a>
			{#if today}<a
					href={resolve(`/journal/day/${today}`)}
					class="flex min-h-11 items-center rounded-xl border border-slate-gray/20 px-4 text-sm font-semibold text-pale-silver transition-colors hover:border-cyan-glow/40 hover:text-soft-white"
				>
					{journalTexts.journal.today}
				</a>{/if}
		</div>
	</div>

	{#if today}<Calendar {today} />{:else}<div
			class="h-96 rounded-3xl bg-soft-dark-blue"
			aria-hidden="true"
		></div>{/if}
	<JournalEntries />
	<GuideList />
	<WeeklyCard />
	<MoodTrend />
	<PatternInsights />

	<section aria-labelledby="reflections-heading" class="space-y-4">
		<h2 id="reflections-heading" class="text-sm font-bold text-soft-white">
			{journalTexts.journal.dailyReflections}
		</h2>
		{#each (reflections ?? []).slice(0, SHOWN_REFLECTIONS) as reflection (reflection.id)}
			<ReflectionCard {reflection}>
				{#snippet header()}
					<a
						href={resolve(`/journal/day/${reflection.date}`)}
						class="text-xs font-bold text-violet-ink tabular-nums underline-offset-4 hover:underline"
					>
						{formatDate(`${reflection.date}T00:00:00`, {
							weekday: 'long',
							month: 'short',
							day: 'numeric'
						})}
					</a>
				{/snippet}
			</ReflectionCard>
		{/each}
		{#if reflectionsFailed}
			<Trouble
				text={journalTexts.journal.reflectionsNotLoaded}
				onRetry={loadReflections}
				class="mt-3"
			/>
		{:else if reflections?.length === 0}
			<p class="text-sm text-slate-gray">{journalTexts.journal.noDaily}</p>
		{/if}
	</section>
</div>
