<script lang="ts">
	import { sectionTexts } from '$lib/i18n/sections-page';
	import { journalTexts } from '$lib/i18n/journal-page';
	import Trouble from '$lib/components/Trouble.svelte';
	import Waiting from '$lib/components/Waiting.svelte';
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { ChevronLeft, ChevronRight, MessageCircle, PenLine, Trash2 } from 'lucide-svelte';
	import { apiJson, apiSend, describeError } from '$lib/api/client';
	import Dialog from '$lib/components/Dialog.svelte';
	import MoodIcon from '$lib/components/MoodIcon.svelte';
	import SupportNotice from '$lib/components/SupportNotice.svelte';
	import { emotionDisplay, isEmotionLabel } from '$lib/emotion/palette';
	import { formatDate, t } from '$lib/i18n';
	import { formatScore } from '$lib/journal/score';
	import { LOCAL_PROVIDER } from '$lib/config/provider-defaults';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { addDays, localTimeZone } from '$lib/time/day';
	import { today } from '$lib/time/today.svelte';
	import type { CheckIn, DailyReflection, JournalDay } from '$lib/types/journal';
	import EntryList from './EntryList.svelte';
	import ReflectionCard from './ReflectionCard.svelte';

	/** Everything from one day in one place: how it felt, what was written, what was talked about. */
	let { day }: { day: string } = $props();

	const timeZone = localTimeZone();
	let about = $state<JournalDay | null>(null);
	let failed = $state(false);
	let isReflecting = $state(false);
	let toDelete = $state.raw<CheckIn | 'reflection' | null>(null);
	let confirmOpen = $state(false);

	const isToday = $derived(day === today.day);
	const isEmpty = $derived(
		about !== null &&
			about.checkIns.length + about.entries.length + about.conversations.length === 0 &&
			!about.reflection
	);
	/** Without either there is nothing to reflect on. */
	const canReflect = $derived(
		about !== null && about.checkIns.length + about.conversations.length > 0
	);

	/** The server has looked; the rules are large, and this page needs them for nothing else. */
	const support = $derived(
		about?.support && settingsStore.responseLanguage !== 'auto'
			? { ...about.support, language: settingsStore.responseLanguage }
			: (about?.support ?? null)
	);

	onMount(load);
	async function load() {
		failed = false;
		try {
			about = await apiJson<JournalDay>(
				`/api/journal/days/${day}?timeZone=${encodeURIComponent(timeZone)}`
			);
		} catch {
			failed = true;
		}
	}

	/** `?focus=<id>` comes from the search, also while this day is open already. */
	const wanted = $derived(page.url.searchParams.get('focus'));
	const isLoaded = $derived(about !== null);
	$effect(() => {
		if (isLoaded && wanted) void show(wanted);
	});
	async function show(wanted: string) {
		await tick();
		const found = document.querySelector<HTMLElement>(`[data-focus-id="${CSS.escape(wanted)}"]`);
		if (!found) return uiStore.setNotice(journalTexts.journal.somethingGone, 'error');
		found.scrollIntoView({ block: 'center' });
		found.focus({ preventScroll: true });
	}

	/** By the same rule as `reflectOnDay` on the server, which asks this one and nobody else. */
	const asked = $derived(
		settingsStore.choice ?? (about?.isKeptLocal ? LOCAL_PROVIDER : settingsStore.offer.deeper)
	);
	const writer = $derived(settingsStore.find(asked));

	async function reflect() {
		if (!about || isReflecting) return;
		isReflecting = true;
		uiStore.clearNotice();
		try {
			about.reflection = await apiJson<DailyReflection>('/api/reflections', {
				method: 'POST',
				body: { date: day, timeZone, provider: settingsStore.choice }
			});
		} catch (error) {
			uiStore.setNotice(describeError(error, journalTexts.journal.dayNotReflected), 'error');
		} finally {
			isReflecting = false;
		}
	}

	async function remove() {
		if (!about || !toDelete) return;
		try {
			if (toDelete === 'reflection') {
				await apiSend('/api/reflections', {
					method: 'DELETE',
					body: { id: about.reflection!.id }
				});
				about.reflection = null;
			} else {
				const { id } = toDelete;
				await apiSend('/api/mood', { method: 'DELETE', body: { id } });
				about.checkIns = about.checkIns.filter((checkIn) => checkIn.id !== id);
				// What was written about it stays, but no longer points at it.
				about.entries = about.entries.map((entry) =>
					entry.moodLogId === id ? { ...entry, moodLogId: null, mood: null } : entry
				);
			}
		} catch (error) {
			uiStore.setNotice(describeError(error, t.errors.notChanged), 'error');
		}
	}

	const feelingOf = ({ moodLabel }: CheckIn) =>
		isEmotionLabel(moodLabel) ? emotionDisplay(moodLabel) : moodLabel;
	const timeOf = ({ createdAt }: CheckIn) => formatDate(createdAt, { timeStyle: 'short' });
	const headingClass = 'text-sm font-bold text-soft-white';
	const cardClass = 'rounded-2xl border border-slate-gray/10 bg-soft-dark-blue/70 p-4';
</script>

<div class="space-y-8">
	<div>
		<a
			href={resolve('/journal')}
			class="inline-flex min-h-11 items-center gap-1 text-sm text-slate-gray hover:text-soft-white"
		>
			<ChevronLeft size={16} aria-hidden="true" />
			{t.app.navJournal}
		</a>
		<div class="flex flex-wrap items-center justify-between gap-3">
			<h1
				class="min-w-0 font-display text-2xl font-extrabold tracking-tight text-soft-white md:text-3xl"
			>
				{formatDate(`${day}T00:00:00`, {
					weekday: 'long',
					year: 'numeric',
					month: 'long',
					day: 'numeric'
				})}
			</h1>
			<nav class="flex shrink-0" aria-label={journalTexts.journal.otherDays}>
				<a
					href={resolve(`/journal/day/${addDays(day, -1)}`)}
					aria-label={journalTexts.journal.dayBefore}
					class="icon-button inline-flex h-11 w-11 items-center justify-center text-slate-gray hover:text-soft-white"
				>
					<ChevronLeft size={18} aria-hidden="true" />
				</a>
				{#if !isToday}
					<a
						href={resolve(`/journal/day/${addDays(day, 1)}`)}
						aria-label={journalTexts.journal.dayAfter}
						class="icon-button inline-flex h-11 w-11 items-center justify-center text-slate-gray hover:text-soft-white"
					>
						<ChevronRight size={18} aria-hidden="true" />
					</a>
				{/if}
			</nav>
		</div>
		<a
			href={resolve(`/journal/write?day=${day}`)}
			class="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-cyan-glow px-4 text-sm font-bold text-deep-navy transition-colors hover:bg-cyan-glow/90"
		>
			<PenLine size={16} aria-hidden="true" />
			{journalTexts.journal.writeAboutDay}
		</a>
	</div>

	<!-- After "Done" the writer comes here. -->
	<SupportNotice {support} />

	{#if failed}
		<Trouble text={journalTexts.journal.dayNotLoaded} onRetry={load} class="mt-3" />
	{:else if !about}
		<Waiting />
	{:else}
		{#if isEmpty}
			<p class="rounded-3xl border border-dashed border-slate-gray/15 p-6 text-sm text-slate-gray">
				{isToday ? journalTexts.journal.emptyToday : journalTexts.journal.emptyDay}
			</p>
		{/if}

		{#if about.checkIns.length > 0}
			<section aria-labelledby="day-moods" class="space-y-3">
				<h2 id="day-moods" class={headingClass}>{journalTexts.journal.howItFelt}</h2>
				<ul class="space-y-2">
					{#each about.checkIns as checkIn (checkIn.id)}
						<li
							data-focus-id={checkIn.id}
							tabindex="-1"
							class="{cardClass} flex items-start gap-3 focus:outline-2 focus:outline-cyan-glow/60"
						>
							<span class="mt-0.5 text-cyan-ink" aria-hidden="true">
								<MoodIcon
									name={isEmotionLabel(checkIn.moodLabel) ? checkIn.moodLabel : 'neutral'}
									size={18}
								/>
							</span>
							<div class="min-w-0 flex-1 text-sm">
								<p class="text-soft-white">
									<span class="font-semibold">{feelingOf(checkIn)}</span>
									<span class="text-slate-gray tabular-nums">
										{formatScore(checkIn.moodScore)} · {timeOf(checkIn)}
									</span>
								</p>
								{#if checkIn.energyLevel !== null || checkIn.stressLevel !== null}
									<p class="text-xs text-slate-gray">
										{[
											checkIn.energyLevel !== null && `${t.mood.energy} ${checkIn.energyLevel}/5`,
											checkIn.stressLevel !== null && `${t.mood.stress} ${checkIn.stressLevel}/5`
										]
											.filter(Boolean)
											.join(' · ')}
									</p>
								{/if}
								{#if checkIn.note}
									<p class="mt-1 break-words whitespace-pre-wrap text-pale-silver">
										{checkIn.note}
									</p>
								{/if}
								<a
									href={resolve(`/journal/write?day=${day}&mood=${checkIn.id}`)}
									class="inline-flex min-h-11 items-center text-xs font-semibold text-cyan-ink underline-offset-4 hover:underline md:min-h-8"
								>
									{t.mood.writeAboutMood}
								</a>
							</div>
							<button
								type="button"
								onclick={() => {
									toDelete = checkIn;
									confirmOpen = true;
								}}
								aria-label={journalTexts.journal.deleteCheckIn(feelingOf(checkIn), timeOf(checkIn))}
								class="icon-button inline-flex h-11 w-11 shrink-0 items-center justify-center text-slate-gray hover:text-soft-red"
							>
								<Trash2 size={16} aria-hidden="true" />
							</button>
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		{#if about.entries.length > 0}
			<section aria-labelledby="day-entries" class="space-y-3">
				<h2 id="day-entries" class={headingClass}>{journalTexts.journal.yourEntries}</h2>
				<EntryList
					entries={about.entries}
					showDay={false}
					onDeleted={(id) => {
						if (about) about.entries = about.entries.filter((entry) => entry.id !== id);
					}}
				/>
			</section>
		{/if}

		{#if about.conversations.length > 0}
			<section aria-labelledby="day-talks" class="space-y-3">
				<h2 id="day-talks" class={headingClass}>{journalTexts.journal.talkedAbout}</h2>
				<ul class="space-y-2">
					{#each about.conversations as talk (talk.id)}
						<li>
							<a
								href={resolve(`/chat?conversation=${talk.id}&message=${talk.messageId}`)}
								class="{cardClass} flex min-h-11 items-center gap-3 text-sm text-pale-silver transition-colors hover:border-cyan-glow/40 hover:text-soft-white"
							>
								<MessageCircle size={16} class="shrink-0 text-cyan-ink" aria-hidden="true" />
								<span class="min-w-0 flex-1 truncate">
									{talk.title ?? t.common.conversation}
								</span>
								<span class="shrink-0 text-xs text-slate-gray">
									{sectionTexts.sections.messages_count(talk.count)}
								</span>
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		{#if about.reflection || canReflect}
			<section aria-labelledby="day-reflection" class="space-y-3" aria-busy={isReflecting}>
				<h2 id="day-reflection" class={headingClass}>{journalTexts.journal.moondayReflects}</h2>
				{#if about.reflection}
					<ReflectionCard reflection={about.reflection} />
				{/if}
				<div class="flex flex-wrap items-center gap-3">
					{#if canReflect}
						<button
							type="button"
							onclick={reflect}
							disabled={isReflecting || !writer}
							class="min-h-11 cursor-pointer rounded-xl border border-violet-glow/30 px-4 text-sm font-semibold text-violet-ink hover:bg-violet-glow/10 disabled:cursor-default disabled:opacity-50"
						>
							{isReflecting
								? journalTexts.journal.reflecting
								: about.reflection
									? journalTexts.journal.reflectAgain
									: journalTexts.journal.reflectOnDay}
						</button>
					{/if}
					{#if about.reflection}
						<button
							type="button"
							onclick={() => {
								toDelete = 'reflection';
								confirmOpen = true;
							}}
							class="min-h-11 cursor-pointer px-2 text-sm text-slate-gray hover:text-soft-red"
						>
							{t.common.delete}
						</button>
					{/if}
				</div>
				{#if canReflect}
					<p class="text-xs text-slate-gray">
						{writer
							? journalTexts.journal.reflectionGoesTo(writer.label)
							: asked
								? journalTexts.journal.reflectionStays
								: t.privacy.nobodyAi}
					</p>
				{/if}
			</section>
		{/if}
	{/if}
</div>

<Dialog
	bind:open={confirmOpen}
	title={toDelete === 'reflection'
		? journalTexts.journal.deleteReflectionTitle
		: journalTexts.journal.deleteCheckInTitle}
	description={journalTexts.journal.deleteEntryNote}
	variant="destructive"
	confirmLabel={t.common.delete}
	onconfirm={remove}
/>
