<script lang="ts">
	import { t } from '$lib/i18n';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { apiJson, describeError } from '$lib/api/client';
	import { BUILTIN_CHARACTERS } from '$lib/characters/builtin';
	import { CHARACTER_LIMITS, type Trait } from '$lib/characters/types';
	import { characterStore, type CharacterDraft } from '$lib/stores/character.svelte';
	import SupportCard from '$lib/components/SupportCard.svelte';
	import UnsavedGuard from '$lib/components/UnsavedGuard.svelte';
	import { supportFor } from '$lib/safety/support';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';

	/** Makes or changes one of the user's own characters, and lets them hear it before they decide. */
	let {
		initial,
		id
	}: {
		initial: CharacterDraft;
		/** The character being changed; without one, a new one is made. */
		id?: string;
	} = $props();

	// The form starts from what is given and then belongs to the user.
	// svelte-ignore state_referenced_locally
	let draft = $state<CharacterDraft>({ ...initial, traits: { ...initial.traits } });
	/** What the form began with, to know whether anything would be lost. */
	const begun = JSON.stringify($state.snapshot(draft));
	let isSaving = $state(false);
	let error = $state<string | null>(null);
	let sample = $state(t.characters.sampleMessage);
	let reply = $state<string | null>(null);
	let isTrying = $state(false);
	/** A message to try out can be a message all the same. Needs no answer to show. */
	let support = $state.raw<ReturnType<typeof supportFor>>(null);

	const SLIDERS: Array<{ trait: Trait; label: string; low: string; high: string }> = [
		{
			trait: 'warmth',
			label: t.characters.warmth,
			low: t.characters.warmthLow,
			high: t.characters.warmthHigh
		},
		{
			trait: 'humor',
			label: t.characters.humor,
			low: t.characters.humorLow,
			high: t.characters.humorHigh
		},
		{
			trait: 'sarcasm',
			label: t.characters.sarcasm,
			low: t.characters.sarcasmLow,
			high: t.characters.sarcasmHigh
		},
		{
			trait: 'honesty',
			label: t.characters.candor,
			low: t.characters.candorLow,
			high: t.characters.candorHigh
		},
		{
			trait: 'formality',
			label: t.characters.formality,
			low: t.characters.formalityLow,
			high: t.characters.formalityHigh
		},
		{
			trait: 'moralDirectness',
			label: t.characters.guidance,
			low: t.characters.guidanceLow,
			high: t.characters.guidanceHigh
		}
	];

	async function save(event: SubmitEvent) {
		event.preventDefault();
		if (isSaving) return;
		if (!draft.name.trim()) {
			error = t.characters.needsName;
			return;
		}
		isSaving = true;
		error = null;
		try {
			const saved = await characterStore.save(draft, id);
			if (!id) characterStore.chooseCharacter(saved.id);
			uiStore.setNotice(
				id ? t.characters.isUpdated(saved.name) : t.characters.nowCompanion(saved.name)
			);
			await goto(resolve('/settings'));
		} catch (reason) {
			error = describeError(reason, t.characters.notSaved);
		} finally {
			isSaving = false;
		}
	}

	async function tryOut() {
		if (isTrying || !sample.trim()) return;
		isTrying = true;
		support = supportFor(sample, new Date(), settingsStore.responseLanguage);
		reply = null;
		try {
			const answer = await apiJson<{ reply: string }>('/api/characters/preview', {
				method: 'POST',
				// It may not have a name yet.
				body: {
					...draft,
					name: draft.name.trim() || t.characters.unnamed,
					message: sample,
					provider: settingsStore.provider
				}
			});
			reply = answer.reply;
		} catch (reason) {
			uiStore.setNotice(describeError(reason, t.characters.noAnswer), 'error');
		} finally {
			isTrying = false;
		}
	}

	const inputClass =
		'mt-1 w-full rounded-xl border border-slate-gray/15 bg-deep-navy px-3 py-2 text-sm text-soft-white focus:border-cyan-glow/40';
	const labelClass = 'block text-sm font-semibold text-pale-silver';
</script>

<UnsavedGuard dirty={!isSaving && JSON.stringify(draft) !== begun} />
<form onsubmit={save} class="space-y-6">
	<div class="ambient-panel space-y-5 rounded-3xl p-5 shadow-xl md:p-6">
		<div>
			<label for="character-name" class={labelClass}>{t.common.name}</label>
			<input
				id="character-name"
				bind:value={draft.name}
				maxlength={CHARACTER_LIMITS.name}
				autocomplete="off"
				aria-invalid={error !== null && !draft.name.trim()}
				class={inputClass}
			/>
		</div>
		<div>
			<label for="character-description" class={labelClass}>{t.characters.inASentence}</label>
			<input
				id="character-description"
				bind:value={draft.description}
				maxlength={CHARACTER_LIMITS.description}
				autocomplete="off"
				class={inputClass}
			/>
		</div>
		<div>
			<label for="character-look" class={labelClass}>{t.characters.movesLike}</label>
			<select id="character-look" bind:value={draft.look} class="select-dark mt-1 w-full text-sm">
				{#each BUILTIN_CHARACTERS as { key } (key)}
					<option value={key}>{t.builtin[key]}</option>
				{/each}
			</select>
		</div>
		<fieldset>
			<legend class={labelClass}>{t.characters.howItSounds}</legend>
			<div class="mt-2 grid gap-4 sm:grid-cols-2">
				{#each SLIDERS as { trait, label, low, high } (trait)}
					<div>
						<label for="trait-{trait}" class="text-sm text-slate-gray">
							{label} <span class="tabular-nums">({draft.traits[trait]})</span>
						</label>
						<input
							id="trait-{trait}"
							type="range"
							min="1"
							max="10"
							bind:value={draft.traits[trait]}
							class="range-dark mt-1 w-full"
						/>
						<div class="flex justify-between text-xs text-slate-gray" aria-hidden="true">
							<span>{low}</span><span>{high}</span>
						</div>
					</div>
				{/each}
			</div>
		</fieldset>
		<div>
			<label for="character-guide" class={labelClass}>{t.characters.anythingElse}</label>
			<textarea
				id="character-guide"
				bind:value={draft.guide}
				rows="4"
				maxlength={CHARACTER_LIMITS.guide}
				aria-describedby="character-boundaries"
				placeholder={t.characters.guidePlaceholder}
				class={inputClass}></textarea>
			<p id="character-boundaries" class="mt-2 text-xs text-slate-gray">
				{t.characters.onlyManner}
			</p>
		</div>
	</div>

	<section
		aria-labelledby="try-heading"
		class="ambient-panel space-y-3 rounded-3xl p-5 shadow-xl md:p-6"
	>
		<h2 id="try-heading" class="text-sm font-bold text-soft-white">{t.characters.hearIt}</h2>
		<label for="character-sample" class="block text-sm text-slate-gray">
			{t.characters.samplePrivacy}
		</label>
		<div class="flex flex-col gap-2 sm:flex-row">
			<input
				id="character-sample"
				bind:value={sample}
				maxlength="500"
				autocomplete="off"
				class="{inputClass} mt-0 flex-1"
			/>
			<button
				type="button"
				onclick={tryOut}
				disabled={isTrying || !sample.trim()}
				class="min-h-11 cursor-pointer rounded-xl border border-cyan-glow/25 px-4 text-sm font-semibold text-cyan-ink hover:bg-cyan-glow/10 disabled:cursor-default disabled:opacity-60"
			>
				{isTrying ? t.characters.listening : t.characters.tryIt}
			</button>
		</div>
		<div aria-live="polite">
			{#if support}
				<SupportCard {...support} emergencyNumber={settingsStore.localEmergencyNumber || null} />
			{/if}
			{#if reply}
				<p
					class="rounded-2xl border-l-2 border-moon-amber/60 bg-deep-navy/45 p-4 text-sm leading-relaxed whitespace-pre-wrap text-pale-silver"
				>
					{reply}
				</p>
			{/if}
		</div>
	</section>

	{#if error}
		<p role="alert" class="text-sm text-soft-red">{error}</p>
	{/if}
	<div class="flex flex-wrap items-center gap-3">
		<button
			type="submit"
			disabled={isSaving}
			class="primary-action min-h-11 cursor-pointer rounded-xl px-5 text-sm font-bold disabled:opacity-60"
		>
			{isSaving ? t.common.saving : id ? t.common.saveChanges : t.characters.saveAndChoose}
		</button>
		<a
			href={resolve('/settings')}
			class="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-gray hover:text-pale-silver"
		>
			{t.common.cancel}
		</a>
	</div>
</form>
