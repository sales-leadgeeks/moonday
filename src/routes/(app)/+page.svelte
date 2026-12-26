<script lang="ts">
	import { homeTexts } from '$lib/i18n/home-page';
	import { connection } from '$lib/connection.svelte';
	import { t } from '$lib/i18n';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { onMount, tick } from 'svelte';
	import { moodStore, MOODS } from '$lib/stores/mood.svelte';
	import MoodCheckIn from '$lib/components/MoodCheckIn.svelte';
	import MoodIcon from '$lib/components/MoodIcon.svelte';
	import AvatarMoon from '$lib/components/AvatarMoon.svelte';
	import { characterStore } from '$lib/stores/character.svelte';
	import StillOpen from '$lib/components/StillOpen.svelte';
	import SupportNotice from '$lib/components/SupportNotice.svelte';
	import { supportFor } from '$lib/stores/support.svelte';
	import { emotionDisplay } from '$lib/emotion/palette';
	import { HeartPulse, MessageCircle, NotebookPen, NotebookTabs, Wind } from 'lucide-svelte';
	import { resolveRoute } from '$app/paths';

	onMount(() => {
		void moodStore.load();
		return connection.onReturn(() => void moodStore.load());
	});

	const todayLog = $derived(moodStore.todayLog);

	let todayMoodDetails = $derived.by(() => {
		if (!todayLog) return null;
		return MOODS.find((m) => m.label === todayLog.moodLabel) || null;
	});

	/**
	 * A check-in may say that somebody is in danger. The card stays for a day, also after a reload, and also after a calmer
	 * check-in: a sudden calm can be a sign of its own.
	 */
	const support = $derived.by(() => {
		for (const { note, createdAt } of moodStore.logs.slice(0, 20)) {
			const found = supportFor(note, createdAt);
			if (found) return found;
		}
		return null;
	});

	/** On a slow phone the rules take a moment. The server has said by then that nothing cheerful fits. */
	const isHeavy = $derived(support || moodStore.logs.some(({ isAboutDanger }) => isAboutDanger));

	/** Feelings change within a day. */
	let isAgain = $state(moodStore.currentCheckIn.note.trim() !== '');
	let againButton = $state<HTMLButtonElement>();
	let supportPlace = $state<HTMLDivElement>();
	let form = $state<HTMLDivElement>();
	async function checkInAgain() {
		isAgain = true;
		await tick();
		form?.querySelector('button')?.focus();
	}
	async function afterCheckIn() {
		const wasAgain = isAgain;
		isAgain = false;
		await tick();
		if (wasAgain) againButton?.focus({ preventScroll: Boolean(support) });
		// Whoever wrote something like that is still looking at the end of the form.
		if (support) supportPlace?.scrollIntoView({ block: 'start' });
	}

	let greetingMessage = $derived.by(() => {
		const name = characterStore.ownName;
		if (todayLog) {
			// Nothing cheerful over a note like that.
			if (isHeavy) return homeTexts.home.hereWithYou(name);
			return homeTexts.home.gladYouCheckedIn(name);
		}
		return homeTexts.home.greeting(name);
	});
</script>

<svelte:head>
	<title>{t.app.title}</title>
</svelte:head>

<div class="flex w-full flex-1 flex-col space-y-8 py-2">
	<section
		class="flex flex-col items-center gap-3 text-center md:gap-4"
		aria-labelledby="home-heading"
	>
		<!-- Sized wrapper: AvatarMoon's root is h-full w-full, so size comes from its parent. -->
		<div class="h-40 w-40 shrink-0 md:h-56 md:w-56">
			<AvatarMoon />
		</div>
		<div class="space-y-2">
			<p class="eyebrow hidden md:block">{homeTexts.home.eyebrow}</p>
			<h1
				id="home-heading"
				class="font-display text-2xl font-extrabold tracking-[-0.04em] text-soft-white select-none sm:text-3xl md:text-5xl"
			>
				{homeTexts.home.headingStart}
				<span class="bg-gradient-to-r from-cyan-glow to-violet-glow bg-clip-text text-transparent">
					{homeTexts.home.headingEnd}
				</span>
			</h1>
			<p class="mx-auto max-w-lg text-sm leading-relaxed text-slate-gray md:text-base">
				{greetingMessage}
			</p>
		</div>
		<div class="flex flex-col items-center gap-1.5">
			<a
				href={resolveRoute('/chat')}
				class="primary-action inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-base font-bold"
			>
				<MessageCircle size={18} aria-hidden="true" />
				<span>{homeTexts.home.talk}</span>
			</a>
			<p class="text-xs text-slate-gray">{homeTexts.home.picksUp}</p>
			<button
				type="button"
				onclick={() => (uiStore.breatheOpen = true)}
				aria-haspopup="dialog"
				class="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-pale-silver hover:bg-soft-white/5"
			>
				<Wind size={16} aria-hidden="true" />
				<span>{t.breathing.breatheWithMe}</span>
			</button>
		</div>
	</section>

	{#if !moodStore.ready}
		<div class="ambient-panel min-h-72 w-full rounded-[2rem]" aria-hidden="true"></div>
	{:else if !moodStore.checkedInToday || isAgain}
		<section class="ambient-panel w-full rounded-[2rem] p-4 shadow-xl md:p-6">
			{#if support}
				<SupportNotice {support} class="mb-6" />
			{/if}
			<div bind:this={form}><MoodCheckIn onCheckedIn={afterCheckIn} /></div>
		</section>
	{:else}
		<section
			class="ambient-panel w-full animate-[fadeIn_0.5s_ease-out] space-y-6 rounded-[2rem] p-6 text-center shadow-xl md:p-8"
			aria-labelledby="today-heading"
		>
			<div class="space-y-2">
				<span class="eyebrow block">{homeTexts.home.todaysCheckIn}</span>
				<h2 id="today-heading" class="font-display text-2xl font-bold text-soft-white">
					{isHeavy ? homeTexts.home.checkedInPlainly : homeTexts.home.checkedIn}
				</h2>
			</div>

			<!-- Right where the form was, and not somewhere above it. -->
			<div bind:this={supportPlace} class="text-left empty:hidden">
				<SupportNotice {support} />
			</div>

			{#if todayLog && todayMoodDetails}
				<div class="dark-section flex flex-col items-center justify-center rounded-2xl p-6">
					<span class="mb-3" aria-hidden="true">
						<MoodIcon
							name={todayMoodDetails.icon}
							size={48}
							strokeWidth={1.4}
							color={todayMoodDetails.hex}
						/>
					</span>
					<span class="mb-1 text-lg font-bold text-soft-white">
						{emotionDisplay(todayMoodDetails.label)}
					</span>

					{#if todayLog.energyLevel !== null || todayLog.stressLevel !== null}
						<div
							class="mt-4 flex w-full max-w-xs justify-around gap-6 border-t border-slate-gray/10 pt-4 text-sm text-slate-gray"
						>
							{#if todayLog.energyLevel !== null}
								<div class="text-center">
									<span class="mb-1 block text-sm text-slate-gray">{t.mood.energy}</span>
									<span class="font-semibold text-cyan-ink tabular-nums">
										{todayLog.energyLevel} / 5
									</span>
								</div>
							{/if}
							{#if todayLog.stressLevel !== null}
								<div class="text-center">
									<span class="mb-1 block text-sm text-slate-gray">{t.mood.stress}</span>
									<span class="font-semibold text-soft-red tabular-nums">
										{todayLog.stressLevel} / 5
									</span>
								</div>
							{/if}
						</div>
					{/if}

					{#if todayLog.note}
						<div
							class="mt-4 w-full max-w-sm rounded-xl border border-slate-gray/10 bg-soft-dark-blue p-3 text-center text-sm [overflow-wrap:anywhere] text-pale-silver italic"
						>
							"{todayLog.note}"
						</div>
					{/if}
				</div>
			{/if}

			<p class="mx-auto max-w-sm text-sm leading-relaxed text-slate-gray">
				{homeTexts.home.revisit}
			</p>

			<div class="flex flex-wrap justify-center gap-2">
				<a
					href={resolveRoute('/journal')}
					class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-gray/10 bg-soft-dark-blue px-4 text-sm font-semibold text-soft-white transition-all duration-300 hover:bg-slate-gray/10"
				>
					<NotebookTabs size={17} aria-hidden="true" />
					<span>{homeTexts.home.viewJournal}</span>
				</a>
				<button
					type="button"
					bind:this={againButton}
					onclick={checkInAgain}
					class="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-gray/10 bg-soft-dark-blue px-4 text-sm font-semibold text-soft-white transition-all duration-300 hover:bg-slate-gray/10"
				>
					<HeartPulse size={17} aria-hidden="true" />
					<span>{homeTexts.home.again}</span>
				</button>
				{#if todayLog}
					<a
						href={resolveRoute(`/journal/write?mood=${todayLog.id}`)}
						class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-cyan-ink underline-offset-4 hover:underline"
					>
						<NotebookPen size={17} aria-hidden="true" />
						<span>{t.mood.writeAboutMood}</span>
					</a>
				{/if}
			</div>
		</section>
	{/if}

	<StillOpen />
</div>

<style>
	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
</style>
