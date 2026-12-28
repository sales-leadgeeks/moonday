<script lang="ts">
	import { settingsTexts } from '$lib/i18n/settings-page';
	import { onMount, tick } from 'svelte';
	import { t } from '$lib/i18n';
	import { enhance } from '$app/forms';
	import { describeError, watchServer } from '$lib/api/client';
	import { Check, CircleCheck, TriangleAlert } from 'lucide-svelte';
	import {
		DEFAULT_FORMALITY,
		DEFAULT_TONE,
		FORMALITY_OPTIONS,
		SARCASM_LEVELS,
		TONE_OPTIONS,
		normalizeFormality,
		normalizeSarcasm,
		normalizeTone
	} from '$lib/settings/communicationStyle';
	import { uiStore } from '$lib/stores/ui.svelte';
	import UnsavedGuard from '$lib/components/UnsavedGuard.svelte';
	import SupportNotice from '$lib/components/SupportNotice.svelte';
	import { supportFor } from '$lib/stores/support.svelte';
	import SettingsSection from './SettingsSection.svelte';

	type Fields = Record<'name' | 'bio' | 'occupation' | 'communicationStyle', string>;
	type Profile = {
		name: string | null;
		bio: string | null;
		occupation: string | null;
		communicationStyle: unknown;
	};
	/** What the server said about the last attempt to save. */
	type ProfileForm = {
		success?: boolean;
		error?: { _form?: string } & Partial<Record<keyof Fields, string[]>>;
		values?: Fields;
		/** What was changed on another device since this page was opened. */
		elsewhere?: Partial<Profile>;
	} | null;

	let {
		open = $bindable(false),
		profile,
		form,
		isSubmitting = $bindable(false)
	}: {
		open?: boolean;
		profile: Profile;
		form: ProfileForm;
		isSubmitting?: boolean;
	} = $props();
	/** Before that the browser would send the form itself, and the server takes it for one from somewhere else. */
	let isReady = $state(false);
	onMount(() => (isReady = true));

	// What is typed belongs to whoever types it: nothing but a new page puts back what was saved.
	// svelte-ignore state_referenced_locally
	const typed = $state({
		name: form?.values?.name ?? profile.name ?? '',
		occupation: form?.values?.occupation ?? profile.occupation ?? '',
		bio: form?.values?.bio ?? profile.bio ?? ''
	});

	// Initialize local states from profile.communicationStyle or form values or defaults
	const commStyle = $derived.by((): Record<string, unknown> => {
		if (form?.values?.communicationStyle) {
			try {
				return JSON.parse(form.values.communicationStyle);
			} catch (e) {
				console.error('Failed to parse form communicationStyle value:', e);
			}
		}
		return (profile.communicationStyle ?? {}) as Record<string, unknown>;
	});

	let tone = $state<string>(DEFAULT_TONE);
	let formality = $state<string>(DEFAULT_FORMALITY);
	let sarcasmLevelNum = $state(1);
	let warmth = $state(4);
	let directness = $state(3);
	let humor = $state(2);
	let responseLength = $state(2);
	let questionFrequency = $state(2);
	let curiosity = $state(3);
	let selectedPreset = $state<Style['preset']>(null);

	const companionPresets = [
		{
			id: 'calm-operator',
			name: settingsTexts.settings.styleCalm,
			description: settingsTexts.settings.styleCalmNote,
			tone: 'Straightforward',
			formality: 'Professional',
			sarcasm: 0,
			warmth: 3,
			directness: 4,
			humor: 1,
			responseLength: 2,
			questionFrequency: 1,
			curiosity: 2
		},
		{
			id: 'friendly-copilot',
			name: settingsTexts.settings.styleFriendly,
			description: settingsTexts.settings.styleFriendlyNote,
			tone: 'Empathetic',
			formality: 'Casual / Gen Z',
			sarcasm: 1,
			warmth: 5,
			directness: 3,
			humor: 3,
			responseLength: 3,
			questionFrequency: 3,
			curiosity: 4
		},
		{
			id: 'dryly-witty-observer',
			name: settingsTexts.settings.styleWitty,
			description: settingsTexts.settings.styleWittyNote,
			tone: 'Analytical',
			formality: 'To-the-point',
			sarcasm: 3,
			warmth: 3,
			directness: 4,
			humor: 4,
			responseLength: 2,
			questionFrequency: 2,
			curiosity: 4
		}
	] as const;

	type Style = Record<'tone' | 'formality', string> &
		Record<
			| 'sarcasmLevelNum'
			| 'warmth'
			| 'directness'
			| 'humor'
			| 'responseLength'
			| 'questionFrequency'
			| 'curiosity',
			number
		> & { preset: string | null };

	const numberOr = (value: unknown, usual: number) =>
		value !== null && value !== undefined && Number.isFinite(Number(value)) ? Number(value) : usual;

	/** A stored style as the form shows it: lowercase seeds and aliases become an <option>, and what is missing the default. */
	function readStyle(style: Record<string, unknown>): Style {
		const sarcasm = normalizeSarcasm(style.sarcasmLevel);
		return {
			tone: style.tone ? normalizeTone(style.tone) : DEFAULT_TONE,
			formality: style.formality ? normalizeFormality(style.formality) : DEFAULT_FORMALITY,
			sarcasmLevelNum: sarcasm ? [0, 2, 4, 5][SARCASM_LEVELS.indexOf(sarcasm)] : 1,
			warmth: numberOr(style.warmth, 4),
			directness: numberOr(style.directness, 3),
			humor: numberOr(style.humor, 2),
			responseLength: numberOr(style.responseLength, 2),
			questionFrequency: numberOr(style.questionFrequency, 2),
			curiosity: numberOr(style.curiosity, 3),
			// The chosen preset is saved alongside the style, so its card stays marked.
			preset: companionPresets.find(({ id }) => id === style.preset)?.id ?? null
		};
	}
	const toStore = ({ sarcasmLevelNum: level, ...style }: Style) =>
		JSON.stringify({ ...style, sarcasmLevel: normalizeSarcasm(level) });

	// Synchronize when commStyle changes
	$effect(() => {
		const style = readStyle(commStyle);
		({ tone, formality, sarcasmLevelNum, warmth, directness, humor } = style);
		({ responseLength, questionFrequency, curiosity, preset: selectedPreset } = style);
	});
	const styleNow = $derived(
		toStore({
			tone,
			formality,
			sarcasmLevelNum,
			warmth,
			directness,
			humor,
			responseLength,
			questionFrequency,
			curiosity,
			preset: selectedPreset
		})
	);

	const FIELDS = ['name', 'occupation', 'bio'] as const;
	/** Compared with what the server has; after saving, that is this. */
	const isChanged = $derived(
		!isSubmitting &&
			(FIELDS.some((field) => typed[field].trim() !== (profile[field] ?? '').trim()) ||
				styleNow !==
					toStore(readStyle((profile.communicationStyle ?? {}) as Record<string, unknown>)))
	);

	/** What the form began with, and what was changed in it. The server leaves the rest alone, and replaces nothing it was not shown. */
	// svelte-ignore state_referenced_locally
	let before = $state.raw(profile);
	const edit = $derived(
		JSON.stringify({
			before: {
				name: before.name,
				bio: before.bio,
				occupation: before.occupation,
				communicationStyle: before.communicationStyle
			},
			changed: [
				...FIELDS.filter((field) => typed[field].trim() !== (before[field] ?? '').trim()),
				...(styleNow !==
				toStore(readStyle((before.communicationStyle ?? {}) as Record<string, unknown>))
					? ['communicationStyle']
					: [])
			]
		})
	);

	const now = $derived(JSON.stringify([FIELDS.map((field) => typed[field]), styleNow]));
	/** What was saved last. With one more letter, that is no longer what stands here. */
	let savedAs = $state('');

	// Pretty label for the UI
	let sarcasmLabel = $derived.by(() => {
		if (sarcasmLevelNum === 0) return settingsTexts.settings.levelNone;
		if (sarcasmLevelNum <= 2) return settingsTexts.settings.levelMild;
		if (sarcasmLevelNum <= 4) return settingsTexts.settings.levelSpicy;
		return settingsTexts.settings.levelBrutal;
	});

	let previewResponse = $derived.by(() => {
		const opening =
			tone === 'Empathetic'
				? settingsTexts.settings.previewWarm
				: settingsTexts.settings.previewClear;
		const warmthLine = warmth >= 4 ? settingsTexts.settings.previewSoft : '';
		const nextStep =
			directness >= 4 ? settingsTexts.settings.previewFirm : settingsTexts.settings.previewSmaller;
		const question = questionFrequency >= 4 ? settingsTexts.settings.previewAsk : '';
		const curiosityLine = curiosity >= 4 ? settingsTexts.settings.previewDetail : '';
		return `${opening} ${warmthLine} ${nextStep}${curiosityLine}${question}`
			.replace(/\s+/g, ' ')
			.trim();
	});

	function updateTrait(
		trait: 'warmth' | 'directness' | 'humor' | 'responseLength' | 'questionFrequency' | 'curiosity',
		val: number
	) {
		if (trait === 'warmth') warmth = val;
		else if (trait === 'directness') directness = val;
		else if (trait === 'humor') humor = val;
		else if (trait === 'responseLength') responseLength = val;
		else if (trait === 'questionFrequency') questionFrequency = val;
		else if (trait === 'curiosity') curiosity = val;
	}

	function applyPreset(preset: (typeof companionPresets)[number]) {
		selectedPreset = preset.id;
		tone = preset.tone;
		formality = preset.formality;
		sarcasmLevelNum = preset.sarcasm;
		warmth = preset.warmth;
		directness = preset.directness;
		humor = preset.humor;
		responseLength = preset.responseLength;
		questionFrequency = preset.questionFrequency;
		curiosity = preset.curiosity;
	}
</script>

<UnsavedGuard dirty={isChanged || isSubmitting} />

<SettingsSection bind:open title={settingsTexts.settings.profileTitle}>
	<p class="text-xs text-slate-gray">
		{settingsTexts.settings.profileIntro}
	</p>

	{#if form?.error?._form}
		<div
			role="alert"
			class="flex items-center gap-2 rounded-xl border border-soft-red/20 bg-soft-red/10 p-3 text-xs text-soft-red"
		>
			<TriangleAlert size={16} aria-hidden="true" />
			<span>{form.error._form}</span>
		</div>
	{/if}

	<form
		method="POST"
		use:enhance={({ controller }) => {
			const hadFocus =
				document.activeElement instanceof HTMLElement ? document.activeElement : null;
			uiStore.clearNotice();
			isSubmitting = true;
			const stopWatching = watchServer((reason) => {
				controller.abort();
				isSubmitting = false;
				uiStore.setNotice(describeError(reason, settingsTexts.settings.profileNotSaved), 'error');
			});
			return async ({ update, result }) => {
				stopWatching();
				isSubmitting = false;
				// It never got there, or something broke. The error page would take what was typed with it.
				if (result.type === 'error')
					uiStore.setNotice(settingsTexts.settings.profileNotSaved, 'error');
				// The session has ended. Leaving now would take what was typed with it.
				else if (result.type === 'redirect') uiStore.setNotice(t.errors.signInToSave, 'error');
				else {
					await update({ reset: false });
					// Whoever saves again has seen it.
					if (result.type === 'failure') before = { ...before, ...form?.elsewhere };
					if (result.type === 'success') {
						before = profile;
						for (const field of FIELDS) typed[field] = profile[field] ?? '';
						savedAs = now;
					}
				}
				await tick();
				// To what has to be put right, or back to where it was: a field that is switched off for a moment loses it.
				(document.querySelector<HTMLElement>('[aria-invalid="true"]') ?? hadFocus)?.focus();
			};
		}}
		class="space-y-4 pt-2"
	>
		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<!-- Name Field -->
			<div class="flex flex-col gap-1.5">
				<label for="name" class="text-xs font-semibold text-pale-silver">
					{settingsTexts.settings.yourName}
				</label>
				<input
					type="text"
					id="name"
					name="name"
					autocomplete="off"
					disabled={isSubmitting}
					bind:value={typed.name}
					aria-invalid={Boolean(form?.error?.name)}
					aria-describedby={form?.error?.name ? 'name-error' : undefined}
					class="w-full rounded-xl border border-border-subtle bg-surface-raised p-3 text-xs text-soft-white transition-all focus:border-violet-glow focus:ring-2 focus:ring-violet-glow/50 focus:outline-none disabled:opacity-55"
					placeholder={settingsTexts.settings.namePlaceholder}
				/>
				{#if form?.error?.name}
					<span id="name-error" role="alert" class="text-xs font-semibold text-soft-red">
						{form.error.name[0]}
					</span>
				{/if}
			</div>

			<!-- Occupation Field -->
			<div class="flex flex-col gap-1.5">
				<label for="occupation" class="text-xs font-semibold text-pale-silver">
					{settingsTexts.settings.occupation}
				</label>
				<input
					type="text"
					id="occupation"
					name="occupation"
					autocomplete="off"
					disabled={isSubmitting}
					bind:value={typed.occupation}
					aria-invalid={Boolean(form?.error?.occupation)}
					aria-describedby={form?.error?.occupation ? 'occupation-error' : undefined}
					class="w-full rounded-xl border border-border-subtle bg-surface-raised p-3 text-xs text-soft-white transition-all focus:border-violet-glow focus:ring-2 focus:ring-violet-glow/50 focus:outline-none disabled:opacity-55"
					placeholder={settingsTexts.settings.occupationPlaceholder}
				/>
				{#if form?.error?.occupation}
					<span id="occupation-error" role="alert" class="text-xs font-semibold text-soft-red">
						{form.error.occupation[0]}
					</span>
				{/if}
			</div>
		</div>

		<!-- Bio Field -->
		<div class="flex flex-col gap-1.5">
			<label for="bio" class="text-xs font-semibold text-pale-silver">
				{settingsTexts.settings.bio}
			</label>
			<textarea
				id="bio"
				name="bio"
				rows="3"
				disabled={isSubmitting}
				bind:value={typed.bio}
				aria-invalid={Boolean(form?.error?.bio)}
				aria-describedby={form?.error?.bio ? 'bio-error' : undefined}
				class="w-full resize-none rounded-xl border border-border-subtle bg-surface-raised p-3 text-xs text-soft-white transition-all focus:border-violet-glow focus:ring-2 focus:ring-violet-glow/50 focus:outline-none disabled:opacity-55"
				placeholder={settingsTexts.settings.bioPlaceholder}></textarea>
			{#if form?.error?.bio}
				<span id="bio-error" role="alert" class="text-xs font-semibold text-soft-red">
					{form.error.bio[0]}
				</span>
			{/if}
			<!-- Only for what is being written now. -->
			<SupportNotice support={typed.bio === (profile.bio ?? '') ? null : supportFor(typed.bio)} />
		</div>

		<!-- Communication Style GUI Form -->
		<div class="space-y-4 rounded-2xl border border-slate-gray/5 bg-deep-navy/30 p-4">
			<h3 class="text-xs font-bold tracking-wider text-soft-white uppercase">
				{settingsTexts.settings.communicationStyle}
			</h3>

			<div class="grid gap-2 md:grid-cols-3">
				{#each companionPresets as preset (preset.id)}
					<button
						type="button"
						onclick={() => applyPreset(preset)}
						disabled={isSubmitting}
						aria-pressed={selectedPreset === preset.id}
						class="rounded-xl border p-3 text-left transition-colors {selectedPreset === preset.id
							? 'border-moon-amber/70 bg-moon-amber/8 ring-2 ring-moon-amber/40'
							: 'border-slate-gray/10 bg-deep-navy/20 hover:border-violet-glow/30'}"
					>
						<span class="flex items-center justify-between gap-2">
							<span class="text-xs font-semibold text-pale-silver">{preset.name}</span>
							{#if selectedPreset === preset.id}
								<span
									class="inline-flex items-center gap-1 rounded-full bg-moon-amber px-2 py-0.5 text-xs font-bold text-deep-navy"
								>
									<Check size={12} strokeWidth={3} aria-hidden="true" />
									<span>{t.common.selected}</span>
								</span>
							{/if}
						</span>
						<span class="mt-1 block text-xs text-slate-gray">{preset.description}</span>
					</button>
				{/each}
			</div>

			<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
				<!-- Tone Dropdown -->
				<div class="flex flex-col gap-1.5">
					<label for="tone" class="text-xs font-semibold text-pale-silver">
						{settingsTexts.settings.tone}
					</label>
					<select
						id="tone"
						bind:value={tone}
						disabled={isSubmitting}
						class="select-dark w-full text-sm disabled:opacity-55"
					>
						{#each TONE_OPTIONS as option (option)}
							<option value={option}>{settingsTexts.styles[option]}</option>
						{/each}
					</select>
				</div>

				<!-- Formality Dropdown -->
				<div class="flex flex-col gap-1.5">
					<label for="formality" class="text-xs font-semibold text-pale-silver">
						{settingsTexts.settings.formality}
					</label>
					<select
						id="formality"
						bind:value={formality}
						disabled={isSubmitting}
						class="select-dark w-full text-sm disabled:opacity-55"
					>
						{#each FORMALITY_OPTIONS as option (option)}
							<option value={option}>{settingsTexts.styles[option]}</option>
						{/each}
					</select>
				</div>

				<!-- Sarcasm Level Slider -->
				<div class="flex flex-col gap-1.5">
					<div class="flex items-center justify-between">
						<label for="sarcasmLevelRange" class="text-xs font-semibold text-pale-silver">
							{settingsTexts.settings.sarcasmLevel}
						</label>
						<span class="text-xs font-bold text-violet-ink">{sarcasmLabel}</span>
					</div>
					<div class="flex items-center gap-x-3 py-1">
						<span class="text-xs text-slate-gray">{settingsTexts.settings.levelNone}</span>
						<input
							type="range"
							id="sarcasmLevelRange"
							disabled={isSubmitting}
							min="0"
							max="5"
							bind:value={sarcasmLevelNum}
							class="range-dark min-w-0 flex-1"
						/>
						<span class="text-right text-xs font-semibold text-slate-gray">
							{settingsTexts.settings.levelBrutal}
						</span>
					</div>
				</div>
			</div>

			<div class="grid grid-cols-1 gap-x-6 gap-y-4 pt-1 sm:grid-cols-2">
				{#each [{ id: 'warmth', label: settingsTexts.settings.warmth, value: warmth }, { id: 'directness', label: settingsTexts.settings.directness, value: directness }, { id: 'humor', label: settingsTexts.settings.humor, value: humor }, { id: 'responseLength', label: settingsTexts.settings.responseLength, value: responseLength }, { id: 'questionFrequency', label: settingsTexts.settings.questions, value: questionFrequency }, { id: 'curiosity', label: settingsTexts.settings.curiosity, value: curiosity }] as control (control.id)}
					<div class="flex flex-col gap-1.5">
						<div class="flex items-center justify-between text-xs">
							<label for={control.id} class="font-semibold text-pale-silver">{control.label}</label>
							<span class="text-violet-ink tabular-nums">{control.value}/5</span>
						</div>
						<input
							id={control.id}
							type="range"
							disabled={isSubmitting}
							min="1"
							max="5"
							step="1"
							value={control.value}
							oninput={(event) =>
								updateTrait(
									control.id as
										| 'warmth'
										| 'directness'
										| 'humor'
										| 'responseLength'
										| 'questionFrequency'
										| 'curiosity',
									Number((event.currentTarget as HTMLInputElement).value)
								)}
							class="range-dark"
						/>
					</div>
				{/each}
			</div>

			<div class="rounded-xl border border-violet-glow/20 bg-violet-glow/5 p-3">
				<p class="text-xs font-bold tracking-wider text-violet-ink uppercase">
					{settingsTexts.settings.livePreview}
				</p>
				<p class="mt-1.5 text-xs leading-relaxed text-pale-silver">“{previewResponse}”</p>
			</div>

			<input type="hidden" name="communicationStyle" value={styleNow} />
			<input type="hidden" name="edit" value={edit} />

			{#if form?.error?.communicationStyle}
				<span class="text-xs font-semibold text-soft-red">{form.error.communicationStyle[0]}</span>
			{/if}
		</div>

		<!-- Submit Button -->
		<div class="flex flex-wrap items-center gap-3 pt-2">
			<button
				type="submit"
				disabled={isSubmitting || !isReady}
				class="flex cursor-pointer items-center gap-2 rounded-xl border border-violet-glow/20 bg-violet-glow/5 px-4 py-2.5 text-xs font-semibold tracking-wide text-violet-ink transition-all duration-300 hover:bg-violet-glow/15 disabled:border-slate-gray/15 disabled:bg-slate-gray/10 disabled:text-slate-gray"
			>
				{#if isSubmitting}
					<span>{t.common.saving}</span>
				{:else}
					<span>{settingsTexts.settings.saveProfile}</span>
				{/if}
			</button>
			<div role="status">
				{#if form?.success && !isSubmitting && savedAs === now}
					<div
						class="flex items-center gap-2 rounded-xl border border-calm-green/20 bg-calm-green/10 p-3 text-xs text-calm-green"
					>
						<CircleCheck size={16} aria-hidden="true" />
						<span>{settingsTexts.settings.profileSaved}</span>
					</div>
				{/if}
			</div>
		</div>
	</form>
</SettingsSection>
