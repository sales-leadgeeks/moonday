<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { BUILTIN_LIST } from '$lib/characters/builtin';
	import type { Character } from '$lib/characters/types';
	import CharacterEditor from '$lib/components/characters/CharacterEditor.svelte';
	import { characterStore, type CharacterDraft } from '$lib/stores/character.svelte';

	/** `/settings/characters/new`, from scratch or `?from=` another one, or the ID of one to change. */
	const isNew = $derived(page.params.ref === 'new');
	const source = $derived(
		characterStore.find(isNew ? page.url.searchParams.get('from') : page.params.ref)
	);
	let loaded = $state(false);

	onMount(() => void characterStore.load().finally(() => (loaded = true)));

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
		look: BUILTIN_LIST[0].look,
		traits: { warmth: 6, humor: 5, sarcasm: 2, honesty: 6, formality: 4, moralDirectness: 4 },
		guide: ''
	};
	const initial = $derived.by((): CharacterDraft | null => {
		if (!isNew) return source?.isCustom ? draftOf(source) : null;
		return source ? { ...draftOf(source), name: `My ${source.name}`.slice(0, 60) } : blank;
	});
</script>

<svelte:head>
	<title>{isNew ? 'New character' : 'Edit character'} · MOONDAY</title>
</svelte:head>

<div class="mx-auto w-full max-w-2xl space-y-6">
	<div>
		<p class="eyebrow">Companion</p>
		<h1
			class="font-display mt-2 text-2xl font-extrabold tracking-tight text-soft-white md:text-3xl"
		>
			{isNew ? 'A character of your own' : 'Change your character'}
		</h1>
		<p class="mt-2 text-sm text-slate-gray">
			Only you can see and talk to it. MOONDAY stays MOONDAY underneath.
		</p>
	</div>
	{#if !loaded}
		<p class="text-sm text-slate-gray">Looking…</p>
	{:else if initial}
		{#key page.url.href}
			<CharacterEditor {initial} id={isNew ? undefined : page.params.ref} />
		{/key}
	{:else}
		<p class="text-sm text-pale-silver">
			This character does not exist any more.
			<a class="underline underline-offset-4" href={resolve('/settings')}>Back to settings</a>
		</p>
	{/if}
</div>
