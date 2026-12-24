<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { apiJson, describeError } from '$lib/api/client';
	import { BUILTIN_CHARACTERS } from '$lib/characters/builtin';
	import { CHARACTER_LIMITS, type Trait } from '$lib/characters/types';
	import { characterStore, type CharacterDraft } from '$lib/stores/character.svelte';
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
	let isSaving = $state(false);
	let error = $state<string | null>(null);
	let sample = $state('I had a long day and nothing worked.');
	let reply = $state<string | null>(null);
	let isTrying = $state(false);

	const SLIDERS: Array<{ trait: Trait; label: string; low: string; high: string }> = [
		{ trait: 'warmth', label: 'Warmth', low: 'matter-of-fact', high: 'very warm' },
		{ trait: 'humor', label: 'Humor', low: 'serious', high: 'playful' },
		{ trait: 'sarcasm', label: 'Sarcasm', low: 'none', high: 'plenty' },
		{ trait: 'honesty', label: 'Candor', low: 'tactful', high: 'blunt' },
		{ trait: 'formality', label: 'Formality', low: 'casual', high: 'formal' },
		{ trait: 'moralDirectness', label: 'Guidance', low: 'just listens', high: 'gives direction' }
	];

	async function save(event: SubmitEvent) {
		event.preventDefault();
		if (isSaving) return;
		if (!draft.name.trim()) {
			error = 'Give your character a name.';
			return;
		}
		isSaving = true;
		error = null;
		try {
			const saved = await characterStore.save(draft, id);
			if (!id) characterStore.selectCharacter(saved.id);
			uiStore.setNotice(id ? `${saved.name} is updated.` : `${saved.name} is now your companion.`);
			await goto(resolve('/settings'));
		} catch (reason) {
			error = describeError(reason, 'It could not be saved. Your changes are still here.');
		} finally {
			isSaving = false;
		}
	}

	async function tryOut() {
		if (isTrying || !sample.trim()) return;
		isTrying = true;
		reply = null;
		try {
			const answer = await apiJson<{ reply: string }>('/api/characters/preview', {
				method: 'POST',
				// It may not have a name yet.
				body: {
					...draft,
					name: draft.name.trim() || 'Unnamed',
					message: sample,
					provider: settingsStore.provider
				}
			});
			reply = answer.reply;
		} catch (reason) {
			uiStore.setNotice(describeError(reason, 'No answer came. Please try again.'), 'error');
		} finally {
			isTrying = false;
		}
	}

	const inputClass =
		'mt-1 w-full rounded-xl border border-slate-gray/15 bg-deep-navy px-3 py-2 text-sm text-soft-white focus:border-cyan-glow/40';
	const labelClass = 'block text-sm font-semibold text-pale-silver';
</script>

<form onsubmit={save} class="space-y-6">
	<div class="ambient-panel space-y-5 rounded-3xl p-5 shadow-xl md:p-6">
		<div>
			<label for="character-name" class={labelClass}>Name</label>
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
			<label for="character-description" class={labelClass}>In a sentence</label>
			<input
				id="character-description"
				bind:value={draft.description}
				maxlength={CHARACTER_LIMITS.description}
				autocomplete="off"
				class={inputClass}
			/>
		</div>
		<div>
			<label for="character-look" class={labelClass}>Moves like</label>
			<select id="character-look" bind:value={draft.look} class="select-dark mt-1 w-full text-sm">
				{#each BUILTIN_CHARACTERS as { key, name } (key)}
					<option value={key}>{name}</option>
				{/each}
			</select>
		</div>
		<fieldset>
			<legend class={labelClass}>How it sounds</legend>
			<div class="mt-2 grid gap-4 sm:grid-cols-2">
				{#each SLIDERS as { trait, label, low, high } (trait)}
					<div>
						<label for="trait-{trait}" class="text-sm text-slate-gray"
							>{label} <span class="tabular-nums">({draft.traits[trait]})</span></label
						>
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
			<label for="character-guide" class={labelClass}>Anything else about its manner</label>
			<textarea
				id="character-guide"
				bind:value={draft.guide}
				rows="4"
				maxlength={CHARACTER_LIMITS.guide}
				aria-describedby="character-boundaries"
				placeholder="For example: speaks like an old sailor, uses short sentences, never asks two questions at once."
				class={inputClass}></textarea>
			<p id="character-boundaries" class="mt-2 text-xs text-slate-gray">
				This changes how MOONDAY sounds, and nothing else. It does not become a therapist, a real
				person or somebody you know, and your safety always comes before the character.
			</p>
		</div>
	</div>

	<section
		aria-labelledby="try-heading"
		class="ambient-panel space-y-3 rounded-3xl p-5 shadow-xl md:p-6"
	>
		<h2 id="try-heading" class="text-sm font-bold text-soft-white">Hear how it answers</h2>
		<label for="character-sample" class="block text-sm text-slate-gray"
			>Your message. It goes to your AI service, and nothing of this is kept.</label
		>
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
				class="min-h-11 cursor-pointer rounded-xl border border-cyan-glow/25 px-4 text-sm font-semibold text-cyan-glow hover:bg-cyan-glow/10 disabled:cursor-default disabled:opacity-60"
				>{isTrying ? 'Listening…' : 'Try it'}</button
			>
		</div>
		<div aria-live="polite">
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
			>{isSaving ? 'Saving…' : id ? 'Save changes' : 'Save and choose'}</button
		>
		<a
			href={resolve('/settings')}
			class="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-gray hover:text-pale-silver"
			>Cancel</a
		>
	</div>
</form>
