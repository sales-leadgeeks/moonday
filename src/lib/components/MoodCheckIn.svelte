<script lang="ts">
	import { t } from '$lib/i18n';
	import { moodStore, MOODS } from '$lib/stores/mood.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import { emotionDisplay } from '$lib/emotion/palette';
	import { supportFor } from '$lib/stores/support.svelte';
	import SupportNotice from './SupportNotice.svelte';
	import UnsavedGuard from './UnsavedGuard.svelte';
	import MoodIcon from './MoodIcon.svelte';
	import { ChevronDown } from 'lucide-svelte';

	let {
		onCheckedIn
	}: {
		onCheckedIn?: () => void;
	} = $props();

	// Unique per instance: the welcome tour embeds this form while the home page
	// may render its own copy underneath.
	const uid = $props.id();

	let checkInState = $derived(moodStore.currentCheckIn);
	// Nothing is selected until the person picks a chip, so a save never records a
	// feeling they did not choose.
	let picked = $state<string | null>(null);
	// A note that was begun and left is not saved unseen with the next feeling.
	let showDetails = $state(Boolean(moodStore.currentCheckIn.note.trim()));
	let saving = $state(false);

	/** While the note is written, also when it cannot be saved; and after it was, where the form stays (the tour). */
	const typed = $derived(supportFor(moodStore.currentCheckIn.note));
	let savedNote = $state('');
	const support = $derived(
		typed ?? (moodStore.currentCheckIn.note.trim() ? null : supportFor(savedNote))
	);

	/** Whether the support card stands here, for what is written or was just saved. */
	export const hasSupport = () => support !== null;

	function handleMoodSelect(mood: (typeof MOODS)[number]) {
		picked = mood.label;
		moodStore.selectMood(mood.label);
		// A note that was begun somewhere else goes along with it, so it has to be seen.
		if (moodStore.currentCheckIn.note.trim()) showDetails = true;
		// Preview only: the moon reacts now, but nothing is recorded until "Save check-in".
		uiStore.setAffect({ label: mood.label, confidence: 1, moodScore: mood.score }, { force: true });
	}

	/** Saves what was chosen. Resolves `false` if that did not work, and `true` also when there is nothing to save. */
	export async function saveChosen(): Promise<boolean> {
		if (!picked) return true;
		if (saving) return false;
		saving = true;
		const written = moodStore.currentCheckIn.note;
		try {
			if (!(await moodStore.submitCheckIn())) return false;
			picked = null;
			savedNote = written;
			uiStore.setNotice(t.mood.saved);
			onCheckedIn?.();
			return true;
		} finally {
			saving = false;
		}
	}
	type Level = 'energyLevel' | 'stressLevel';
	/** A click on the middle counts too, although the slider already stands there. */
	const setLevel = (level: Level) => (event: Event & { currentTarget: HTMLInputElement }) =>
		(moodStore.currentCheckIn[level] = event.currentTarget.valueAsNumber);
</script>

<UnsavedGuard dirty={Boolean(moodStore.currentCheckIn.note.trim())} onlyUnload />

{#snippet level(name: Level, label: string, low: string, high: string, color: string)}
	{@const value = checkInState[name]}
	<div class="space-y-2">
		<div class="flex items-center justify-between text-sm font-semibold text-slate-gray">
			<label for="{uid}-{name}">{label}</label>
			<span class="font-bold tabular-nums {value === null ? '' : color}">
				{value === null ? t.mood.notGiven : `${value} / 5`}
			</span>
		</div>
		<input
			id="{uid}-{name}"
			type="range"
			min="1"
			max="5"
			value={value ?? 3}
			oninput={setLevel(name)}
			onclick={setLevel(name)}
			aria-valuetext={value === null ? t.mood.notGiven : undefined}
			class="range-dark {value === null ? 'opacity-50' : ''}"
		/>
		<div class="flex justify-between text-xs text-slate-gray select-none">
			<span>{low}</span>
			<span>{high}</span>
		</div>
	</div>
{/snippet}

<form
	onsubmit={(event) => {
		event.preventDefault();
		void saveChosen();
	}}
	class="space-y-4"
	aria-labelledby="{uid}-mood-check-in-heading"
>
	<div class="space-y-1">
		<h2 id="{uid}-mood-check-in-heading" class="font-display text-lg font-bold text-soft-white">
			{t.mood.howAreYou}
		</h2>
		<p class="hidden text-sm text-slate-gray sm:block">{t.mood.pickClosest}</p>
	</div>

	<div
		class="-mx-4 flex [scrollbar-width:thin] gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
		role="group"
		aria-label={t.mood.mood}
	>
		{#each MOODS as mood (mood.label)}
			{@const selected = picked === mood.label}
			<button
				type="button"
				onclick={() => handleMoodSelect(mood)}
				aria-label={t.mood.iFeel(emotionDisplay(mood.label).toLowerCase())}
				aria-pressed={selected}
				style:--emotion={mood.hex}
				class="mood-chip inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors select-none"
				class:is-selected={selected}
			>
				<span class="mood-chip-icon" aria-hidden="true">
					<MoodIcon name={mood.icon} size={18} strokeWidth={1.8} />
				</span>
				<span>{emotionDisplay(mood.label)}</span>
			</button>
		{/each}
	</div>

	<div class="flex flex-wrap items-center gap-3">
		<button
			type="submit"
			disabled={!picked || saving}
			class="primary-action min-h-11 cursor-pointer rounded-xl px-5 text-sm font-bold active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
		>
			{saving ? t.common.saving : t.mood.save}
		</button>
		<button
			type="button"
			onclick={() => (showDetails = !showDetails)}
			class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-pale-silver transition-colors hover:text-soft-white"
			aria-expanded={showDetails}
			aria-controls="{uid}-mood-check-in-details"
		>
			<span>{showDetails ? t.mood.hideDetail : t.mood.addDetail}</span>
			<ChevronDown
				size={17}
				class="text-cyan-ink transition-transform {showDetails ? 'rotate-180' : ''}"
				aria-hidden="true"
			/>
		</button>
		{#if !picked}
			<span class="text-sm text-slate-gray">{t.mood.chooseFirst}</span>
		{/if}
	</div>

	{#if showDetails}
		<div id="{uid}-mood-check-in-details" class="dark-section space-y-5 rounded-2xl p-4">
			<div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
				{@render level(
					'energyLevel',
					t.mood.energy,
					t.mood.energyLow,
					t.mood.energyHigh,
					'text-cyan-ink'
				)}
				{@render level(
					'stressLevel',
					t.mood.stress,
					t.mood.stressLow,
					t.mood.stressHigh,
					'text-soft-red'
				)}
			</div>

			<div class="space-y-2">
				<label for="{uid}-reflection-note" class="block text-sm font-semibold text-slate-gray">
					{t.mood.note}
				</label>
				<textarea
					id="{uid}-reflection-note"
					bind:value={moodStore.currentCheckIn.note}
					placeholder={t.mood.notePlaceholder}
					rows="3"
					class="w-full rounded-xl border border-slate-gray/10 bg-deep-navy p-3 text-sm text-soft-white placeholder-slate-gray transition-all duration-300 focus:border-cyan-glow/35"
				></textarea>
			</div>
		</div>
	{/if}
	<SupportNotice {support} />
</form>

<style>
	.mood-chip {
		border-color: color-mix(in srgb, var(--color-cyan-glow) 10%, transparent);
		background-color: color-mix(in srgb, var(--color-deep-navy) 55%, transparent);
		color: var(--color-pale-silver);
	}

	.mood-chip-icon {
		color: var(--emotion);
	}

	.mood-chip:hover {
		border-color: color-mix(in srgb, var(--emotion) 45%, transparent);
	}

	.mood-chip.is-selected {
		border-color: var(--emotion);
		background-color: color-mix(in srgb, var(--emotion) 16%, transparent);
		color: var(--color-soft-white);
	}

	.mood-chip:focus-visible {
		outline: 2px solid var(--emotion);
		outline-offset: 2px;
	}
</style>
