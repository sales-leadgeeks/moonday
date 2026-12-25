<script lang="ts">
	import { t } from '$lib/i18n';
	import { onMount } from 'svelte';
	import { Check, Copy, Pencil, Plus, Trash2 } from 'lucide-svelte';
	import { resolve } from '$app/paths';
	import { describeError } from '$lib/api/client';
	import type { Character, Trait } from '$lib/characters/types';
	import Dialog from '$lib/components/Dialog.svelte';
	import { characterStore } from '$lib/stores/character.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';

	let { onSelect }: { onSelect?: (id: string) => void } = $props();

	let toDelete = $state<Character | null>(null);
	let confirmOpen = $state(false);

	onMount(() => void characterStore.load());

	function select(character: Character) {
		const changed = characterStore.activeId !== character.id;
		characterStore.chooseCharacter(character.id);
		if (changed) uiStore.setNotice(t.characters.nowCompanion(character.name));
		onSelect?.(character.id);
	}

	async function remove() {
		if (!toDelete) return;
		try {
			await characterStore.remove(toDelete.id);
			uiStore.setNotice(t.characters.isGone(toDelete.name));
		} catch (error) {
			uiStore.setNotice(describeError(error, t.characters.notDeleted), 'error');
		}
	}

	const SHOWN: Array<{ trait: Trait; label: string; color: string }> = [
		{ trait: 'warmth', label: t.characters.warmth, color: 'text-moon-amber' },
		{ trait: 'humor', label: t.characters.humor, color: 'text-cyan-ink' },
		{ trait: 'sarcasm', label: t.characters.sarcasm, color: 'text-soft-red' },
		{ trait: 'honesty', label: t.characters.candor, color: 'text-violet-ink' }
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
					<span class="mb-2 flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
						<span class="flex min-w-0 flex-wrap items-center gap-2 font-bold text-soft-white">
							<span class="[overflow-wrap:anywhere]">{character.name}</span>
							{#if selected}
								<span
									class="inline-flex shrink-0 items-center gap-1 rounded-full bg-moon-amber px-2 py-0.5 text-xs font-bold text-deep-navy"
								>
									<Check size={12} strokeWidth={3} aria-hidden="true" />
									<span>{t.common.selected}</span>
								</span>
							{/if}
						</span>
						<span
							class="min-w-0 rounded border border-slate-gray/10 bg-deep-navy/50 px-2 py-0.5 text-xs font-semibold tracking-wider [overflow-wrap:anywhere] text-slate-gray uppercase"
						>
							{character.mood ?? t.characters.yours}
						</span>
					</span>
					<span class="mb-4 flex-1 text-sm leading-relaxed text-pale-silver">
						{character.description}
					</span>
					<span
						class="block w-full space-y-1.5 border-t border-slate-gray/10 pt-3 text-xs text-slate-gray"
					>
						{#each SHOWN as { trait, label, color } (trait)}
							{@const level = dots(character.traits[trait])}
							<span class="flex flex-wrap items-center justify-between gap-x-3">
								<span>{label}</span>
								<span class={color} aria-hidden="true">
									{'●'.repeat(level)}{'○'.repeat(5 - level)}
								</span>
								<span class="sr-only">{t.characters.levelOf(level)}</span>
							</span>
						{/each}
					</span>
				</button>
				<div class="flex flex-wrap gap-1 px-3 pb-2">
					{#if character.isCustom}
						<a
							href={resolve('/(app)/settings/characters/[ref]', { ref: character.id })}
							class={actionClass}
							aria-label={t.characters.editNamed(character.name)}
						>
							<Pencil size={14} aria-hidden="true" />
							{t.common.edit}
						</a>
					{/if}
					<!-- eslint-disable svelte/no-navigation-without-resolve -- resolved; the query is appended -->
					<a
						href="{resolve('/(app)/settings/characters/[ref]', {
							ref: 'new'
						})}?from={encodeURIComponent(character.id)}"
						class={actionClass}
						aria-label={t.characters.makeOwnFromNamed(character.name)}
					>
						<Copy size={14} aria-hidden="true" />
						{t.characters.makeOwnFrom}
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
							aria-label={t.characters.deleteNamed(character.name)}
						>
							<Trash2 size={14} aria-hidden="true" />
							{t.common.delete}
						</button>
					{/if}
				</div>
			</div>
		{/each}
	</div>
	<a
		href={resolve('/(app)/settings/characters/[ref]', { ref: 'new' })}
		class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-cyan-glow/25 px-4 text-sm font-semibold text-cyan-ink transition-colors hover:bg-cyan-glow/10"
	>
		<Plus size={16} aria-hidden="true" />
		{t.characters.create}
	</a>
</div>

<Dialog
	bind:open={confirmOpen}
	title={t.characters.deleteTitle(toDelete?.name ?? t.characters.thisOne)}
	description={t.characters.deleteDescription}
	variant="destructive"
	confirmLabel={t.common.delete}
	onconfirm={remove}
/>
