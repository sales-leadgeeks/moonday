<script lang="ts">
	import { paletteTexts } from '$lib/i18n/palette-page';
	import { goto } from '$app/navigation';
	import { Search } from 'lucide-svelte';
	import { tick } from 'svelte';
	import { apiJson, describeError, isAbortError } from '$lib/api/client';
	import { t } from '$lib/i18n';
	import { supportFor } from '$lib/stores/support.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import {
		MAX_QUERY_LENGTH,
		MIN_QUERY_LENGTH,
		type SearchHit,
		type SearchPlace,
		type SearchResults
	} from '$lib/types/search';
	import { commands, matchesCommand, type Command } from './commands';
	import { hrefOf, segments, whereabouts } from './results';

	/** Goes anywhere, does the common things, and finds words in everything the user wrote. */

	const DEBOUNCE_MS = 220;
	const uid = $props.id();

	let dialog = $state<HTMLDialogElement | null>(null);
	let list = $state<HTMLDivElement | null>(null);
	let query = $state('');
	let results = $state.raw<SearchResults | null>(null);
	let phase = $state<'idle' | 'searching' | 'failed'>('idle');
	let failure = $state('');
	let activeIndex = $state(0);
	let request: AbortController | null = null;

	const words = $derived(query.trim());
	/** "Painless ways to…" is looked for in what somebody wrote, and answered with the way to a person as well. */
	const isDark = $derived(supportFor(words) !== null);
	const found = $derived(
		commands().filter(
			(command) => matchesCommand(command, words) || (isDark && command.id === 'support')
		)
	);
	const isSearch = $derived([...words].length >= MIN_QUERY_LENGTH);
	const hits = $derived(isSearch ? (results?.hits ?? []) : []);
	type Option =
		| { type: 'command'; id: string; command: Command }
		| { type: 'hit'; id: string; hit: SearchHit }
		| { type: 'more'; id: string };
	const options = $derived<Option[]>([
		...found.map((command) => ({ type: 'command', id: command.id, command }) as const),
		...hits.map((hit) => ({ type: 'hit', id: `${hit.kind}-${hit.id}`, hit }) as const),
		...(isSearch && results?.next ? [{ type: 'more', id: 'more' } as const] : [])
	]);
	const optionId = (index: number) => `${uid}-option-${index}`;
	const status = $derived(
		!isSearch
			? ''
			: phase === 'searching'
				? paletteTexts.palette.searching
				: phase === 'failed'
					? failure
					: results
						? hits.length === 0 && found.length > 0
							? paletteTexts.palette.onlyCommands(found.length)
							: results.next
								? paletteTexts.palette.foundFirst(hits.length)
								: paletteTexts.palette.found(hits.length)
						: ''
	);

	$effect(() => {
		if (!dialog) return;
		if (uiStore.paletteOpen && !dialog.open) {
			query = '';
			results = null;
			phase = 'idle';
			activeIndex = 0;
			dialog.showModal();
		} else if (!uiStore.paletteOpen && dialog.open) {
			dialog.close();
		}
	});

	$effect(() => (uiStore.paletteOpen ? uiStore.cover() : undefined));

	$effect(() => {
		const wanted = words;
		request?.abort();
		if (!isSearch) {
			results = null;
			phase = 'idle';
			return;
		}
		phase = 'searching';
		const timer = setTimeout(() => void search(wanted), DEBOUNCE_MS);
		return () => clearTimeout(timer);
	});

	async function search(wanted: string, after?: SearchPlace) {
		request?.abort();
		const own = (request = new AbortController());
		phase = 'searching';
		try {
			const page = await apiJson<SearchResults>('/api/search', {
				method: 'POST',
				body: { query: wanted, after },
				signal: own.signal
			});
			if (own.signal.aborted) return;
			// Something may have been written since the first page, and move the rest along.
			const shown = new Set(after ? hits.map(({ id }) => id) : []);
			const isNew = ({ id }: SearchHit) => !shown.has(id);
			results = { hits: [...(after ? hits : []), ...page.hits.filter(isNew)], next: page.next };
			phase = 'idle';
		} catch (error) {
			if (isAbortError(error)) return;
			failure = describeError(error, paletteTexts.palette.unreachable);
			phase = 'failed';
		}
	}

	async function choose(option: Option | undefined) {
		if (!option) return;
		if (option.type === 'more') {
			await search(words, results!.next!);
			return;
		}
		uiStore.paletteOpen = false;
		// The dialog gives the focus back first; what is opened next takes it from there.
		await tick();
		if (option.type === 'command') await option.command.run();
		// The address is made by `hrefOf`, from routes of this app.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		else await goto(hrefOf(option.hit));
	}

	function onkeydown(event: KeyboardEvent) {
		const last = options.length - 1;
		const target = {
			ArrowDown: activeIndex >= last ? 0 : activeIndex + 1,
			ArrowUp: activeIndex <= 0 ? last : activeIndex - 1
		}[event.key];
		if (event.key === 'Enter' && !event.isComposing) {
			event.preventDefault();
			void choose(options[activeIndex]);
		} else if (target !== undefined && last >= 0) {
			event.preventDefault();
			activeIndex = target;
			void tick().then(() =>
				list?.querySelector(`#${CSS.escape(optionId(activeIndex))}`)?.scrollIntoView({
					block: 'nearest'
				})
			);
		}
	}

	const groups = $derived(
		[
			{
				name: paletteTexts.palette.actions,
				options: options.filter(({ type }) => type === 'command')
			},
			{
				name: paletteTexts.palette.results,
				options: options.filter(({ type }) => type !== 'command')
			}
		].filter((group) => group.options.length > 0)
	);
</script>

<dialog
	bind:this={dialog}
	onclose={() => {
		uiStore.paletteOpen = false;
		request?.abort();
	}}
	onclick={(event) => {
		// The dialog itself is only its backdrop; everything else lies inside the panel.
		if (event.target === dialog) uiStore.paletteOpen = false;
	}}
	aria-label={t.app.search}
	class="palette m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-soft-white md:mx-auto md:mt-[12vh] md:h-auto md:max-w-xl"
>
	{#if uiStore.paletteOpen}
		<div
			class="flex h-full flex-col overflow-hidden border-cyan-glow/20 bg-surface-raised shadow-2xl md:max-h-[70vh] md:rounded-3xl md:border"
		>
			<div class="flex items-center gap-3 border-b border-border-subtle px-4">
				<Search size={18} class="shrink-0 text-slate-gray" aria-hidden="true" />
				<!-- The dialog was opened to type into this. -->
				<!-- svelte-ignore a11y_autofocus -->
				<input
					type="search"
					autofocus
					autocomplete="off"
					maxlength={MAX_QUERY_LENGTH}
					bind:value={query}
					oninput={() => (activeIndex = 0)}
					{onkeydown}
					role="combobox"
					aria-expanded="true"
					aria-autocomplete="list"
					aria-controls="{uid}-list"
					aria-activedescendant={options.length ? optionId(activeIndex) : undefined}
					aria-label={paletteTexts.palette.placeholder}
					placeholder={paletteTexts.palette.placeholder}
					class="min-h-14 w-full bg-transparent text-base outline-none placeholder:text-slate-gray"
				/>
				<button
					type="button"
					onclick={() => (uiStore.paletteOpen = false)}
					class="min-h-11 shrink-0 cursor-pointer px-2 text-xs font-semibold text-slate-gray hover:text-soft-white"
				>
					{t.common.close}
				</button>
			</div>

			<div
				bind:this={list}
				id="{uid}-list"
				role="listbox"
				aria-label={t.app.search}
				class="min-h-0 flex-1 overflow-y-auto p-2"
			>
				{#each groups as group (group.name)}
					<div role="group" aria-label={group.name} class="pb-2">
						<p
							aria-hidden="true"
							class="px-3 pt-2 pb-1 text-xs font-semibold tracking-wider text-slate-gray uppercase"
						>
							{group.name}
						</p>
						{#each group.options as option (option.id)}
							{@const index = options.indexOf(option)}
							<!-- The input keeps the focus and does what a key would do here. -->
							<!-- svelte-ignore a11y_click_events_have_key_events -->
							<div
								id={optionId(index)}
								role="option"
								tabindex="-1"
								aria-selected={index === activeIndex}
								onpointermove={() => (activeIndex = index)}
								onclick={() => void choose(option)}
								class="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm {index ===
								activeIndex
									? 'bg-cyan-glow/12 text-soft-white'
									: 'text-pale-silver'}"
							>
								{#if option.type === 'command'}
									<option.command.Icon
										size={16}
										class="shrink-0 text-cyan-ink"
										aria-hidden="true"
									/>
									<span>{option.command.label}</span>
								{:else if option.type === 'more'}
									<span class="font-semibold text-cyan-ink">{paletteTexts.palette.further}</span>
								{:else}
									<span class="min-w-0 flex-1">
										<span class="block truncate text-xs text-slate-gray">
											{whereabouts(option.hit)}
										</span>
										<span class="line-clamp-2 break-words">
											{#each segments(option.hit) as { text, isMatch }, part (part)}{#if isMatch}<mark
														class="rounded bg-moon-yellow/25 text-soft-white"
													>
														{text}
													</mark>{:else}{text}{/if}{/each}
										</span>
									</span>
								{/if}
							</div>
						{/each}
					</div>
				{/each}
				{#if isSearch && phase === 'idle' && results && options.length === 0}
					<p class="px-3 py-8 text-center text-sm text-slate-gray">
						{paletteTexts.palette.nothing}
					</p>
				{/if}
			</div>
			<p
				role="status"
				class="border-t border-border-subtle px-4 py-2 text-xs {phase === 'failed'
					? 'text-soft-red'
					: 'text-slate-gray'}"
			>
				{status || paletteTexts.palette.hint}
			</p>
		</div>
	{/if}
</dialog>

<style>
	.palette::backdrop {
		background: rgb(0 0 0 / 0.55);
	}
	input[type='search']::-webkit-search-cancel-button {
		display: none;
	}
</style>
