<script lang="ts">
	import { journalTexts } from '$lib/i18n/journal-page';
	import Trouble from '$lib/components/Trouble.svelte';
	import SupportNotice from '$lib/components/SupportNotice.svelte';
	import { supportFor } from '$lib/stores/support.svelte';
	import UnsavedGuard from '$lib/components/UnsavedGuard.svelte';
	import { onMount } from 'svelte';
	import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-svelte';
	import { apiJson, describeError } from '$lib/api/client';
	import { LOCAL_PROVIDER } from '$lib/config/provider-defaults';
	import { emotionDisplay, emotionHex, isEmotionLabel } from '$lib/emotion/palette';
	import { formatDate as format } from '$lib/i18n';
	import { formatScore } from '$lib/journal/score';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { localTimeZone } from '$lib/time/day';

	/** The week so far: what MOONDAY can say about it, what the user says to that, and the numbers behind it. */

	interface WeeklyReflectionData {
		id?: string;
		weekStart?: string;
		summary?: string;
		insights?: string[];
		suggestions?: string[];
		reflection?: string;
		status?: string;
		whatHelped?: string;
		whatFeltHeavy?: string;
		suggestedFocus?: string;
		correction?: string;
	}
	interface EmotionSummaryData {
		weekStart: string;
		sampleSize: { moods: number; messages: number };
		averageMood: number | null;
		previousAverageMood: number | null;
		delta: number | null;
		dailyAverages: { date: string; average: number | null }[];
		topEmotions: { label: string; count: number; share: number }[];
		notableShifts: { date: string; from: number; to: number; change: number }[];
		narrative: string;
		isKeptLocal: boolean;
	}

	let weekly = $state<WeeklyReflectionData | null>(null);
	let weeklyDraft = $state<WeeklyReflectionData | null>(null);
	let weekStart = $state('');
	let weeklyLoading = $state(false);
	let correction = $state('');
	let showCorrection = $state(false);
	let emotionSummary = $state<EmotionSummaryData | null>(null);
	let deeperNarrative = $state<{ text: string; source: 'ai' | 'deterministic' } | null>(null);
	let narrativeLoading = $state(false);
	let isDark = $state(false);
	let phase = $state<'loading' | 'ready' | 'failed'>('loading');

	/** The week ends at the user's midnight. */
	const path = (name: string) => `${name}?timeZone=${encodeURIComponent(localTimeZone())}`;

	onMount(load);
	async function load() {
		phase = 'loading';
		try {
			const week = await apiJson<{
				weekStart: string;
				reflection: typeof weekly;
				draft: typeof weeklyDraft;
				emotionSummary?: EmotionSummaryData | null;
				timeline?: { isDark: boolean };
			}>(path('/api/journal/weekly'));
			weekly = week.reflection;
			weeklyDraft = week.draft;
			weekStart = week.weekStart;
			emotionSummary = week.emotionSummary ?? null;
			isDark = week.timeline?.isDark ?? false;
			phase = 'ready';
		} catch {
			phase = 'failed';
		}
	}

	async function generateWeeklyReflection() {
		weeklyLoading = true;
		uiStore.clearNotice();
		try {
			const data = await apiJson<{ reflection: typeof weekly }>(path('/api/journal/weekly'), {
				method: 'POST'
			});
			weekly = data.reflection;
			// What is being written about it stays.
			if (!correction.trim()) showCorrection = false;
		} catch (error) {
			// Without this the button just reverts from "Generating…" and nothing
			// appears, which is indistinguishable from the click not registering.
			uiStore.setNotice(describeError(error, journalTexts.journal.weeklyFailed), 'error');
		} finally {
			weeklyLoading = false;
		}
	}

	/** By the same rule as the server, which asks this one and nobody else. */
	const writer = $derived(
		settingsStore.find(
			settingsStore.choice ??
				(emotionSummary?.isKeptLocal ? LOCAL_PROVIDER : settingsStore.offer.deeper)
		)
	);

	async function reflectDeeper() {
		narrativeLoading = true;
		uiStore.clearNotice();
		try {
			const data = await apiJson<{ narrative: string; source: 'ai' | 'deterministic' }>(
				path('/api/journal/weekly/narrative') +
					(settingsStore.choice ? `&provider=${settingsStore.choice}` : ''),
				{ method: 'POST' }
			);
			deeperNarrative = { text: data.narrative, source: data.source };
		} catch (error) {
			uiStore.setNotice(describeError(error, journalTexts.journal.deeperFailed), 'error');
		} finally {
			narrativeLoading = false;
		}
	}

	function emotionName(label: string) {
		return isEmotionLabel(label)
			? emotionDisplay(label)
			: label.charAt(0).toUpperCase() + label.slice(1);
	}

	let moodTrend = $derived.by(() => {
		const delta = emotionSummary?.delta;
		if (delta === null || delta === undefined) return null;
		if (Math.abs(delta) < 0.5) return { icon: ArrowRight, text: journalTexts.journal.sameAsLast };
		return delta > 0
			? { icon: ArrowUp, text: journalTexts.journal.lighterThanLast }
			: { icon: ArrowDown, text: journalTexts.journal.heavierThanLast };
	});

	async function giveWeeklyFeedback(action: 'dismiss' | 'correct') {
		if (!weekly || (action === 'correct' && !correction.trim())) return;
		uiStore.clearNotice();
		try {
			const data = await apiJson<{ reflection: typeof weekly }>('/api/journal/weekly', {
				method: 'PATCH',
				body: { id: weekly.id, action, ...(action === 'correct' ? { correction } : {}) }
			});
			weekly = data.reflection;
			correction = '';
			showCorrection = false;
		} catch (error) {
			uiStore.setNotice(describeError(error, journalTexts.journal.responseFailed), 'error');
		}
	}

	const formatDate = (day: string) =>
		format(`${day}T00:00:00`, { weekday: 'long', month: 'short', day: 'numeric' });
</script>

<UnsavedGuard dirty={Boolean(correction.trim())} />
<div class="rounded-3xl border border-violet-glow/20 bg-soft-dark-blue p-5 shadow-xl md:p-6">
	<div class="flex flex-wrap items-start justify-between gap-3">
		<div>
			<h2 class="text-sm font-bold text-soft-white">{journalTexts.journal.weeklyEyebrow}</h2>
			<p class="mt-1 text-sm text-slate-gray">
				{journalTexts.journal.weeklyNote}
			</p>
		</div>
		<button
			type="button"
			onclick={generateWeeklyReflection}
			disabled={weeklyLoading}
			class="min-h-11 rounded-xl bg-violet-glow px-4 text-sm font-semibold text-deep-navy disabled:opacity-50 md:min-h-9"
		>
			{weeklyLoading
				? journalTexts.journal.generating
				: weekly
					? journalTexts.journal.refreshWeekly
					: journalTexts.journal.generateWeekly}
		</button>
	</div>
	{#if weekly && weekly.status !== 'dismissed'}
		<div class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
			<div class="rounded-2xl bg-deep-navy/45 p-3 sm:col-span-2">
				<p class="font-semibold text-pale-silver">{weekly.summary}</p>
			</div>
			<div class="rounded-2xl border border-slate-gray/10 p-3">
				<p class="text-xs font-bold tracking-wide text-cyan-ink uppercase">
					{journalTexts.journal.helped}
				</p>
				<p class="mt-1.5 text-pale-silver">{weekly.whatHelped}</p>
			</div>
			<div class="rounded-2xl border border-slate-gray/10 p-3">
				<p class="text-xs font-bold tracking-wide text-moon-yellow uppercase">
					{journalTexts.journal.heavy}
				</p>
				<p class="mt-1.5 text-pale-silver">{weekly.whatFeltHeavy}</p>
			</div>
			<div class="rounded-2xl border border-violet-glow/20 bg-violet-glow/5 p-3 sm:col-span-2">
				<p class="text-xs font-bold tracking-wide text-violet-ink uppercase">
					{journalTexts.journal.suggestedFocus}
				</p>
				<p class="mt-1.5 text-pale-silver">{weekly.suggestedFocus}</p>
			</div>
		</div>
		{#if weekly.correction}<p class="mt-3 text-sm text-cyan-ink">
				{journalTexts.journal.yourCorrectionIs(weekly.correction)}
			</p>{/if}
		<div class="mt-3 flex flex-wrap items-center gap-2 text-sm">
			<button
				type="button"
				onclick={() => (showCorrection = !showCorrection)}
				class="min-h-11 rounded-lg border border-slate-gray/15 px-3 text-slate-gray hover:text-pale-silver md:min-h-9"
			>
				{journalTexts.journal.correctThis}
			</button>
			<button
				type="button"
				onclick={() => giveWeeklyFeedback('dismiss')}
				class="min-h-11 rounded-lg px-3 text-slate-gray hover:text-soft-red md:min-h-9"
			>
				{journalTexts.journal.dismissInsight}
			</button>
			<span class="ml-auto text-xs text-slate-gray">
				{journalTexts.journal.weekOf(formatDate(weekStart))}
			</span>
		</div>
		{#if showCorrection}
			<div class="mt-3 flex gap-2">
				<input
					bind:value={correction}
					{@attach (field) => field.focus()}
					maxlength="1000"
					placeholder={journalTexts.journal.correctionPlaceholder}
					aria-label={journalTexts.journal.yourCorrection}
					class="min-w-0 flex-1 rounded-xl border border-slate-gray/15 bg-deep-navy px-3 py-2 text-sm text-soft-white"
				/><button
					type="button"
					onclick={() => giveWeeklyFeedback('correct')}
					class="min-h-11 rounded-xl bg-cyan-glow px-3 text-sm font-semibold text-deep-navy md:min-h-9"
				>
					{journalTexts.journal.saveCorrection}
				</button>
			</div>
			<SupportNotice support={supportFor(correction)} class="mt-3" />
		{/if}
	{:else if weekly?.status === 'dismissed'}
		<p class="mt-4 text-sm text-slate-gray">
			{journalTexts.journal.weeklyDismissed}
		</p>
	{:else if weeklyDraft}
		<p class="mt-4 text-sm text-slate-gray">{weeklyDraft.summary}</p>
	{:else if phase === 'failed'}
		<Trouble text={journalTexts.journal.weekNotLoaded} onRetry={load} class="mt-3" />
	{:else if phase === 'ready'}
		<p class="mt-4 text-sm text-slate-gray">
			{journalTexts.journal.noWeekly}
		</p>
	{/if}
	<!-- Also next to a reflection that was written before those words. -->
	{#if isDark && weeklyDraft && weekly?.whatFeltHeavy !== weeklyDraft.whatFeltHeavy}
		<p class="mt-2 text-sm text-pale-silver">
			{weeklyDraft.whatFeltHeavy}
			{weeklyDraft.suggestedFocus}
		</p>
	{/if}

	{#if emotionSummary}
		<section
			aria-labelledby="emotional-weather-heading"
			aria-busy={narrativeLoading}
			class="mt-5 rounded-2xl border border-slate-gray/10 bg-deep-navy/45 p-4"
		>
			<div class="flex flex-wrap items-start justify-between gap-3">
				<h3 id="emotional-weather-heading" class="text-sm font-bold text-soft-white">
					{journalTexts.journal.weatherThisWeek}
				</h3>
				{#if emotionSummary.averageMood !== null}
					<p class="flex flex-wrap items-center gap-1.5 text-sm text-pale-silver">
						<span>
							{journalTexts.journal.averageMood}
							<span class="font-semibold tabular-nums">
								{formatScore(emotionSummary.averageMood)}
							</span>
						</span>
						{#if moodTrend}
							{@const TrendIcon = moodTrend.icon}
							<span class="flex flex-wrap items-center gap-1 text-slate-gray">
								<span aria-hidden="true">·</span>
								<TrendIcon size={14} aria-hidden="true" />
								{moodTrend.text}
							</span>
						{/if}
					</p>
				{/if}
			</div>

			{#if emotionSummary.topEmotions.length > 0}
				<ul aria-label={journalTexts.journal.frequentFeelings} class="mt-3 flex flex-wrap gap-2">
					{#each emotionSummary.topEmotions as emotion (emotion.label)}
						<li
							class="flex items-center gap-1.5 rounded-full border border-slate-gray/15 px-2.5 py-1 text-xs font-semibold text-pale-silver"
						>
							{#if isEmotionLabel(emotion.label)}
								<span
									class="h-2 w-2 rounded-full"
									style:background-color={emotionHex(emotion.label)}
									aria-hidden="true"
								></span>
							{/if}
							{emotionName(emotion.label)}
							<span class="text-slate-gray tabular-nums">{Math.round(emotion.share * 100)}%</span>
						</li>
					{/each}
				</ul>
			{/if}

			{#if emotionSummary.notableShifts.length > 0}
				<ul
					aria-label={journalTexts.journal.noticeableShifts}
					class="mt-3 space-y-1 text-sm text-slate-gray"
				>
					{#each emotionSummary.notableShifts as shift (shift.date)}
						<li>
							{journalTexts.journal.shift(
								formatDate(shift.date),
								formatScore(shift.from),
								formatScore(shift.to),
								shift.change > 0
							)}
						</li>
					{/each}
				</ul>
			{/if}

			<p class="mt-3 text-sm leading-relaxed text-pale-silver" aria-live="polite">
				{deeperNarrative?.text ?? emotionSummary.narrative}
			</p>
			{#if deeperNarrative}
				<p class="mt-1 text-xs text-slate-gray">
					{deeperNarrative.source === 'ai'
						? journalTexts.journal.writtenFromNumbers
						: journalTexts.journal.keptSimple}
				</p>
			{/if}

			<div class="mt-3 flex flex-wrap items-center gap-2">
				<button
					type="button"
					onclick={reflectDeeper}
					disabled={narrativeLoading}
					class="min-h-11 rounded-lg border border-violet-glow/25 px-3 text-sm font-semibold text-violet-ink hover:bg-violet-glow/10 disabled:opacity-50 md:min-h-9"
				>
					{narrativeLoading ? journalTexts.journal.reflecting : journalTexts.journal.reflectDeeper}
				</button>
			</div>
			<p class="mt-3 text-xs text-slate-gray">
				{writer && journalTexts.journal.weekGoesTo(writer.label)}
				{journalTexts.journal.basedOn}
			</p>
		</section>
	{/if}
</div>
