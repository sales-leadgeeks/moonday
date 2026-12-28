<script lang="ts">
	import { t } from '$lib/i18n';
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve, resolveRoute } from '$app/paths';
	import Dialog from '$lib/components/Dialog.svelte';
	import SupportLink from './SupportLink.svelte';
	import MoodCheckIn from '$lib/components/MoodCheckIn.svelte';
	import { LOCAL_PROVIDER } from '$lib/config/provider-defaults';
	import { onboardingCopy } from '$lib/onboarding/copy';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';

	// Mounted by the root layout only while the tour is still pending, so it opens
	// as soon as it appears. Finishing, skipping and Escape all mark it complete,
	// which unmounts it; Settings can set the flag back to show it again.
	let open = $state(true);
	let stepIndex = $state(uiStore.tour.step);
	let nextButton = $state<HTMLButtonElement | null>(null);

	const { usually: answering, offer } = settingsStore;
	const copy = onboardingCopy(
		undefined,
		answering && {
			label: answering.label,
			helpers: settingsStore.helpersOf(answering.name).map(({ label }) => label),
			isHere: offer.localOnly || answering.name === LOCAL_PROVIDER
		}
	);
	let step = $derived(copy.steps[stepIndex]);
	let isLast = $derived(stepIndex === copy.steps.length - 1);

	function complete() {
		// The card goes with the tour. The first page has it as well, no other one does.
		if (checkIn?.hasSupport()) void goto(resolve('/'));
		uiStore.tour = { step: 0, awayOn: null };
		settingsStore.setOnboardingCompleted(true);
	}

	/** A page cannot be read behind a dialog. The tour goes on here once that page is left. */
	const makeRoomFor = (path: string) => () => {
		uiStore.tour = { step: stepIndex, awayOn: path };
	};

	let checkIn = $state<ReturnType<typeof MoodCheckIn> | null>(null);
	async function next(confirm: () => void) {
		if (isLast) {
			// A feeling that was chosen here was meant to be said.
			if ((await checkIn?.saveChosen()) !== false) confirm();
			return;
		}
		stepIndex += 1;
	}

	async function back() {
		if (stepIndex === 0) return;
		stepIndex -= 1;
		// Back is not rendered on the first step; keep focus inside the dialog.
		if (stepIndex === 0) {
			await tick();
			nextButton?.focus();
		}
	}
</script>

<Dialog bind:open role="dialog" title={step.title} onconfirm={complete} oncancel={complete}>
	<div
		{@attach (text) => {
			// Every step begins at its beginning.
			void stepIndex;
			text.scrollTop = 0;
		}}
		class="max-h-[55dvh] space-y-3 overflow-x-clip overflow-y-auto pr-1 text-sm leading-relaxed text-pale-silver"
	>
		<p class="text-xs font-semibold tracking-wide text-slate-gray uppercase">
			{t.onboarding.step(stepIndex + 1, copy.steps.length)}
		</p>
		<!-- The focus stays on "Next", so the new step has to speak for itself. -->
		<div class="space-y-3" aria-live="polite">
			{#each step.paragraphs as paragraph (paragraph)}
				<p>{paragraph}</p>
			{/each}
		</div>

		{#if step.id === 'words'}
			<a
				href={resolveRoute('/privacy')}
				onclick={makeRoomFor('/privacy')}
				class="inline-flex min-h-11 items-center font-semibold text-cyan-ink underline-offset-4 hover:underline md:min-h-9"
			>
				{copy.privacyLink}
			</a>
		{:else if step.id === 'memory'}
			<a
				href={resolveRoute('/memories')}
				onclick={makeRoomFor('/memories')}
				class="inline-flex min-h-11 items-center font-semibold text-cyan-ink underline-offset-4 hover:underline md:min-h-9"
			>
				{copy.memoriesLink}
			</a>
		{:else if step.id === 'setup'}
			<div class="space-y-4 pt-1">
				<MoodCheckIn bind:this={checkIn} />
				<div class="space-y-2">
					<label
						class="block text-sm font-semibold text-slate-gray"
						for="onboarding-emergency-number"
					>
						{copy.emergencyLabel}
					</label>
					<input
						id="onboarding-emergency-number"
						type="text"
						inputmode="tel"
						maxlength="24"
						autocomplete="off"
						value={settingsStore.localEmergencyNumber}
						oninput={(event) =>
							settingsStore.setLocalEmergencyNumber(
								(event.currentTarget as HTMLInputElement).value
							)}
						onblur={({ currentTarget }) =>
							(currentTarget.value = settingsStore.localEmergencyNumber)}
						aria-describedby="onboarding-emergency-hint"
						class="w-full rounded-xl border border-border-subtle bg-surface-raised p-3 text-sm text-soft-white transition-all focus:border-violet-glow focus:ring-2 focus:ring-violet-glow/50 focus:outline-none"
					/>
					<p id="onboarding-emergency-hint" class="text-xs text-slate-gray">
						{copy.emergencyHint}
					</p>
				</div>
			</div>
		{/if}
	</div>

	{#snippet footer({ confirm, cancel })}
		<!-- "Next" comes first in the DOM, so it has the focus when the tour opens. -->
		<div class="flex flex-wrap items-center gap-3">
			<button
				bind:this={nextButton}
				type="button"
				onclick={() => next(confirm)}
				class="min-h-11 cursor-pointer rounded-xl bg-cyan-glow/90 px-5 text-sm font-semibold text-deep-navy transition-colors hover:bg-cyan-glow md:min-h-9"
			>
				{isLast ? t.onboarding.finish : t.onboarding.next}
			</button>
			{#if stepIndex > 0}
				<button
					type="button"
					onclick={back}
					class="min-h-11 cursor-pointer rounded-xl px-4 text-sm font-medium text-pale-silver transition-colors hover:bg-soft-white/5 md:min-h-9"
				>
					{t.onboarding.back}
				</button>
			{/if}
			<button
				type="button"
				onclick={cancel}
				class="ml-auto min-h-11 cursor-pointer rounded-xl px-4 text-sm font-medium text-slate-gray transition-colors hover:text-soft-white md:min-h-9"
			>
				{t.onboarding.skip}
			</button>
			<SupportLink
				class="min-h-11 basis-full text-left text-xs text-slate-gray hover:text-pale-silver md:min-h-9"
			/>
		</div>
	{/snippet}
</Dialog>
