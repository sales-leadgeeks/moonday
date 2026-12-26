<script lang="ts">
	import Trouble from '$lib/components/Trouble.svelte';
	import Waiting from '$lib/components/Waiting.svelte';
	import { t } from '$lib/i18n';
	import { characterTexts } from '$lib/i18n/character-page';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { DEFAULT_CHARACTER_KEY } from '$lib/characters/builtin';
	import type { Character } from '$lib/characters/types';
	import CharacterEditor from '$lib/components/characters/CharacterEditor.svelte';
	import { characterStore, type CharacterDraft } from '$lib/stores/character.svelte';

	/** `/settings/characters/new`, from scratch or `?from=` another one, or the ID of one to change. */
	const isNew = $derived(page.params.ref === 'new');
	const source = $derived(
		characterStore.find(isNew ? page.url.searchParams.get('from') : page.params.ref)
	);
	let loaded = $state(false);

	function load() {
		loaded = false;
		void characterStore.load().finally(() => (loaded = true));
	}
	onMount(load);

	const draftOf = ({ name, description, look, traits, guide }: Character): CharacterDraft => ({
		name,
		description,
		look,
		traits,
		guide
	});
	const blank: CharacterDraft = {
		name: '',
		description: '',
		look: DEFAULT_CHARACTER_KEY,
		traits: { warmth: 6, humor: 5, sarcasm: 2, honesty: 6, formality: 4, moralDirectness: 4 },
		guide: ''
	};
	const initial = $derived.by((): CharacterDraft | null => {
		if (!isNew) return source?.isCustom ? draftOf(source) : null;
		return source
			? { ...draftOf(source), name: characterTexts.characters.myVersion(source.name).slice(0, 60) }
			: blank;
	});
</script>

<svelte:head>
	<title>{characterTexts.characters.pageTitle(isNew)}</title>
</svelte:head>

<div class="mx-auto w-full max-w-2xl space-y-6">
	<div>
		<p class="eyebrow">{t.common.companion}</p>
		<h1
			class="mt-2 font-display text-2xl font-extrabold tracking-tight text-soft-white md:text-3xl"
		>
			{isNew ? characterTexts.characters.newHeading : characterTexts.characters.editHeading}
		</h1>
		<p class="mt-2 text-sm text-slate-gray">
			{characterTexts.characters.onlyYou}
		</p>
	</div>
	{#if !loaded}
		<Waiting />
	{:else if initial}
		{#key page.url.href}
			<CharacterEditor {initial} id={isNew ? undefined : page.params.ref} />
		{/key}
	{:else if characterStore.loadFailed}
		<Trouble text={t.errors.charactersNotLoaded} onRetry={load} />
	{:else}
		<p class="text-sm text-pale-silver">
			{characterTexts.characters.gone}
			<a class="underline underline-offset-4" href={resolve('/settings')}>
				{characterTexts.characters.backToSettings}
			</a>
		</p>
	{/if}
</div>
