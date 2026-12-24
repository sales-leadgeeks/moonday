<script lang="ts">
	import { onMount } from 'svelte';
	import { Check, Copy, Pencil, Plus, Trash2 } from 'lucide-svelte';
	import { resolve } from '$app/paths';
	import { describeError } from '$lib/api/client';
	import type { Character, Trait } from '$lib/characters/types';
	import Dialog from '$lib/components/Dialog.svelte';
	import { characterStore } from '$lib/stores/character.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';

	let { onSelect } = $props<{ onSelect?: (id: string) => void }>();

	let toDelete = $state<Character | null>(null);
	let confirmOpen = $state(false);

	onMount(() => void characterStore.load());

	function select(character: Character) {
		const changed = characterStore.activeId !== character.id;
		characterStore.selectCharacter(character.id);
		if (changed) uiStore.setNotice(`${character.name} is now your companion.`);
		onSelect?.(character.id);
	}

	async function remove() {
		if (!toDelete) return;
		try {
			await characterStore.remove(toDelete.id);
			uiStore.setNotice(`${toDelete.name} is gone.`);
		} catch (error) {
			uiStore.setNotice(describeError(error, 'The character could not be deleted.'), 'error');
		}
	}

	const SHOWN: Array<{ trait: Trait; label: string; color: string }> = [
		{ trait: 'warmth', label: 'Emotional Warmth', color: 'text-yellow-200' },
		{ trait: 'humor', label: 'Humor Level', color: 'text-cyan-400' },
		{ trait: 'sarcasm', label: 'Sarcasm Level', color: 'text-soft-red' },
		{ trait: 'moralDirectness', label: 'Moral Directness', color: 'text-violet-glow' }
	];
	/** Traits go to ten; five dots are easier to take in. */
	const dots = (value: number) => Math.round(value / 2);
	const actionClass =
		'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-slate-gray hover:text-soft-white md:min-h-9';
</script>

<div class="space-y-4">
	<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
		{#each characterStore.list as character (character.id)}
			{@const selected = characterStore.activeCharacter.id === character.id}
			<div
				class="relative flex w-full flex-col rounded-2xl border transition-all duration-300 {selected
					? 'border-moon-amber/70 bg-moon-amber/8 ring-2 ring-moon-amber/40'
					: 'border-slate-gray/10 bg-soft-dark-blue/80 hover:bg-soft-dark-blue'}"
			>
				<button
					type="button"
					onclick={() => select(character)}
					aria-pressed={selected}
					class="flex flex-1 cursor-pointer flex-col rounded-2xl p-5 pb-3 text-left select-none"
				>
					<span class="mb-2 flex w-full items-center justify-between gap-2">
						<span class="flex min-w-0 items-center gap-2 font-bold text-soft-white">
							<span class="truncate">{character.name}</span>
							{#if selected}
								<span
									class="inline-flex shrink-0 items-center gap-1 rounded-full bg-moon-amber px-2 py-0.5 text-xs font-bold text-deep-navy"
								>
									<Check size={12} strokeWidth={3} aria-hidden="true" />
									<span>Selected</span>
								</span>
							{/if}
						</span>
						<span
							class="shrink-0 rounded border border-slate-gray/10 bg-deep-navy/50 px-2 py-0.5 text-xs font-semibold tracking-wider text-slate-gray uppercase"
							>{character.mood ?? 'yours'}</span
						>
					</span>
					<span class="mb-4 flex-1 text-sm leading-relaxed text-pale-silver"
						>{character.description}</span
					>
					<span
						class="block w-full space-y-1.5 border-t border-slate-gray/10 pt-3 text-xs text-slate-gray"
					>
						{#each SHOWN as { trait, label, color } (trait)}
							{@const level = dots(character.traits[trait])}
							<span class="flex items-center justify-between">
								<span>{label}</span>
								<span class={color} aria-hidden="true"
									>{'●'.repeat(level)}{'○'.repeat(5 - level)}</span
								>
								<span class="sr-only">{level} of 5</span>
							</span>
						{/each}
					</span>
				</button>
				<div class="flex flex-wrap gap-1 px-3 pb-2">
					{#if character.isCustom}
						<a
							href={resolve('/(app)/settings/characters/[ref]', { ref: character.id })}
							class={actionClass}
							aria-label="Edit {character.name}"
						>
							<Pencil size={14} aria-hidden="true" /> Edit
						</a>
					{/if}
					<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved; the query is appended -->
					<a
						href="{resolve('/(app)/settings/characters/[ref]', {
							ref: 'new'
						})}?from={encodeURIComponent(character.id)}"
						class={actionClass}
						aria-label="Make your own from {character.name}"
					>
						<Copy size={14} aria-hidden="true" /> Make your own from this
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
					{#if character.isCustom}
						<button
							type="button"
							onclick={() => {
								toDelete = character;
								confirmOpen = true;
							}}
							class="{actionClass} hover:text-soft-red"
							aria-label="Delete {character.name}"
						>
							<Trash2 size={14} aria-hidden="true" /> Delete
						</button>
					{/if}
				</div>
			</div>
		{/each}
	</div>
	<a
		href={resolve('/(app)/settings/characters/[ref]', { ref: 'new' })}
		class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-cyan-glow/25 px-4 text-sm font-semibold text-cyan-glow transition-colors hover:bg-cyan-glow/10"
	>
		<Plus size={16} aria-hidden="true" /> Create a character
	</a>
</div>

<Dialog
	bind:open={confirmOpen}
	title="Delete {toDelete?.name ?? 'this character'}?"
	description="Conversations with them stay and go on with Friendly MOONDAY."
	variant="destructive"
	confirmLabel="Delete"
	onconfirm={remove}
/>
