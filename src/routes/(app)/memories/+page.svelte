<script lang="ts">
	import { memoryTexts } from '$lib/i18n/memories-page';
	import Trouble from '$lib/components/Trouble.svelte';
	import Waiting from '$lib/components/Waiting.svelte';
	import { t } from '$lib/i18n';
	import { onMount, tick, untrack } from 'svelte';
	import { page } from '$app/state';
	import { resolveRoute } from '$app/paths';
	import { catchFocus } from '$lib/focus';
	import { memoryStore, type Memory } from '$lib/stores/memory.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import Dialog from '$lib/components/Dialog.svelte';
	import MemoryCard from '$lib/components/memories/MemoryCard.svelte';
	import MemoryForm from '$lib/components/memories/MemoryForm.svelte';
	import SimilarMemories from '$lib/components/memories/SimilarMemories.svelte';
	import SupportNotice from '$lib/components/SupportNotice.svelte';
	import { supportFor } from '$lib/stores/support.svelte';
	import { MEMORY_TYPE_ORDER, memoryTypeLabel } from '$lib/memory/labels';
	import { isOngoingType } from '$lib/types/memory';
	import { Plus } from 'lucide-svelte';

	let searchQuery = $state('');
	/** A kind of memory, all of them, or the goals and threads that are not done. */
	let selectedType = $state<string>('all');

	let isAdding = $state(false);
	let addButton = $state<HTMLButtonElement | null>(null);
	let recentlyDeleted = $state<Memory | null>(null);
	let undoTimer: ReturnType<typeof setTimeout> | null = null;

	let deleteDialogOpen = $state(false);
	let memoryToDelete = $state<Memory | null>(null);
	let clearAllDialogOpen = $state(false);

	// Decorative constellation: fixed coordinates so renders (and visual snapshots) are stable.
	const STARS: ReadonlyArray<readonly [x: number, y: number, r: number]> = [
		[14, 62, 1.6],
		[32, 40, 2.2],
		[52, 54, 1.4],
		[70, 26, 2.6],
		[92, 44, 1.8],
		[108, 18, 1.4],
		[124, 58, 2.4],
		[146, 36, 1.6],
		[162, 70, 1.3],
		[178, 22, 2],
		[196, 48, 1.5],
		[22, 16, 1.1],
		[60, 80, 1.2],
		[100, 76, 1.1],
		[136, 84, 1.4],
		[186, 86, 1.1],
		[84, 8, 1],
		[204, 14, 1.2]
	];
	const LINKS: ReadonlyArray<readonly [from: number, to: number]> = [
		[0, 1],
		[1, 3],
		[3, 4],
		[4, 6],
		[6, 7],
		[7, 9]
	];

	// `/memories?focus=<id>` (from the chat's "What MOONDAY knows" chips): scroll to and
	// briefly highlight that memory, or say it is gone.
	let highlightedId = $state<string | null>(null);
	let focusStatus = $state<string | null>(null);
	let highlightTimer: ReturnType<typeof setTimeout> | null = null;

	async function focusMemory(id: string) {
		const find = () => memoryStore.list.findIndex((memory) => memory.id === id);
		// What is here may be from before it was added on another device.
		if (find() === -1) await memoryStore.loadMemories();
		const position = find();
		if (position === -1) {
			focusStatus = memoryTexts.memories.noLongerSaved;
			return;
		}
		focusStatus = null;
		// Whatever was looked for before, now it is this one.
		searchQuery = '';
		selectedType = 'all';
		await tick();
		shown = Math.max(shown, position + 1);
		await tick();
		const card = document.querySelector<HTMLElement>(`[data-memory-id="${CSS.escape(id)}"]`);
		if (!card) return;
		// Not gently: long ones above it grow on the way, and it would stop short. Once more when they have.
		for (let round = 0; round < 2; round++) {
			card.scrollIntoView({ behavior: 'auto', block: 'center' });
			await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
		}
		card.focus({ preventScroll: true });
		highlightedId = id;
		if (highlightTimer) clearTimeout(highlightTimer);
		highlightTimer = setTimeout(() => {
			highlightedId = null;
			highlightTimer = null;
		}, 2000);
	}

	// Also while this page is open already, for example from the search.
	const wanted = $derived(page.url.searchParams.get('focus'));
	$effect(() => {
		if (wanted && memoryStore.loaded) untrack(() => void focusMemory(wanted));
	});

	onMount(() => {
		if (page.url.searchParams.get('show') === 'ongoing') selectedType = 'ongoing';
		void memoryStore.loadMemories();
		return () => {
			if (highlightTimer) clearTimeout(highlightTimer);
		};
	});

	// Filtered memories list based on search and type selector
	/** Whoever corrects one and then looks for another keeps what they have begun. */
	const editing = $state<Record<string, boolean>>({});
	let filteredMemories = $derived.by(() => {
		let list = memoryStore.list;

		if (selectedType === 'ongoing') {
			list = list.filter((m) => isOngoingType(m.type) && !m.completedAt);
		} else if (selectedType !== 'all') {
			list = list.filter((m) => m.type === selectedType);
		}

		if (searchQuery.trim()) {
			const query = searchQuery.toLowerCase().trim();
			list = list.filter(
				(m) =>
					m.title.toLowerCase().includes(query) ||
					m.content.toLowerCase().includes(query) ||
					memoryTypeLabel(m.type).toLowerCase().includes(query)
			);
		}

		if (list === memoryStore.list) return list;
		const found = new Set(list);
		return memoryStore.list.filter((m) => found.has(m) || editing[m.id]);
	});

	/** Thousands of cards at once would keep a phone busy for seconds. */
	const PAGE_SIZE = 40;
	let shown = $state(PAGE_SIZE);
	$effect(() => {
		// Another search or category begins at the top again.
		void searchQuery;
		void selectedType;
		shown = PAGE_SIZE;
	});

	function promptDelete(memory: Memory) {
		memoryToDelete = memory;
		deleteDialogOpen = true;
	}

	async function confirmDelete() {
		const memory = memoryToDelete;
		if (!memory) return;
		deleteDialogOpen = false;
		memoryToDelete = null;
		await forget(memory);
	}

	/** Forgets a memory and offers to take that back for a moment. */
	async function forget(memory: Memory) {
		const deleted = await memoryStore.deleteMemory(memory.id);
		if (!deleted) return;
		recentlyDeleted = memory;
		if (undoTimer) clearTimeout(undoTimer);
		undoTimer = setTimeout(() => {
			recentlyDeleted = null;
			undoTimer = null;
		}, 10_000);
		// Also when the browser has given the focus to something else after the question.
		await tick();
		document.getElementById('undo-forget')?.focus({ preventScroll: true });
	}

	function cancelDelete() {
		memoryToDelete = null;
	}

	async function undoDelete() {
		if (!recentlyDeleted) return;
		const memory = recentlyDeleted;
		recentlyDeleted = null;
		if (undoTimer) clearTimeout(undoTimer);
		undoTimer = null;
		await memoryStore.undoDelete(memory);
		await catchFocus(`[data-memory-id="${CSS.escape(memory.id)}"]`, '#content');
	}

	function promptClearAll() {
		clearAllDialogOpen = true;
	}

	async function confirmClearAll() {
		clearAllDialogOpen = false;
		const cleared = await memoryStore.clearAllMemories();
		if (!cleared) {
			uiStore.setNotice(memoryTexts.memories.notCleared, 'error');
		}
	}

	/** The form gives way to the button that opened it, and the focus goes back there. */
	async function stopAdding() {
		isAdding = false;
		await tick();
		addButton?.focus();
	}
</script>

<svelte:head>
	<title>{t.app.navMemories} · MOONDAY</title>
</svelte:head>

{#snippet constellation(className: string)}
	<svg
		viewBox="0 0 216 96"
		class={className}
		aria-hidden="true"
		focusable="false"
		xmlns="http://www.w3.org/2000/svg"
	>
		{#each LINKS as [from, to] (`${from}-${to}`)}
			<line
				x1={STARS[from][0]}
				y1={STARS[from][1]}
				x2={STARS[to][0]}
				y2={STARS[to][1]}
				stroke="currentColor"
				stroke-opacity="0.28"
				stroke-width="0.8"
			/>
		{/each}
		{#each STARS as [cx, cy, r], index (index)}
			<circle
				{cx}
				{cy}
				{r}
				fill={index < 10 ? 'var(--color-moon-amber)' : 'currentColor'}
				fill-opacity={index < 10 ? 0.9 : 0.45}
			/>
		{/each}
	</svg>
{/snippet}

<div class="space-y-8">
	<!-- Page Header -->
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div class="space-y-2">
			<p class="eyebrow">{memoryTexts.memories.eyebrow}</p>
			<h1 class="font-display text-3xl font-extrabold tracking-tight text-soft-white">
				{memoryTexts.memories.heading}
			</h1>
			<p class="text-sm text-slate-gray">
				{memoryTexts.memories.intro}
			</p>
		</div>
		{@render constellation('hidden h-24 w-56 shrink-0 text-cyan-ink sm:block')}
	</div>

	<p role="status" class="text-sm text-slate-gray empty:hidden">{focusStatus ?? ''}</p>

	<!-- Filter and Search Toolbar -->
	<div class="ambient-panel rounded-3xl p-5 shadow-xl md:p-6">
		<div class="flex flex-col items-center justify-between gap-4 md:flex-row">
			<!-- Search Bar -->
			<div class="relative w-full md:flex-1">
				<span
					class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-gray"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						stroke-width="2.5"
						stroke="currentColor"
						class="h-4 w-4"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.636z"
						/>
					</svg>
				</span>
				<input
					type="text"
					bind:value={searchQuery}
					placeholder={memoryTexts.memories.searchPlaceholder}
					aria-label={memoryTexts.memories.search}
					class="min-h-11 w-full rounded-xl border border-slate-gray/10 bg-deep-navy py-2.5 pr-4 pl-10 text-sm text-soft-white placeholder-slate-gray transition-all duration-300 focus:border-violet-glow/30"
				/>
			</div>

			<!-- Filter Type Dropdown -->
			<div class="w-full md:w-60">
				<select
					bind:value={selectedType}
					aria-label={memoryTexts.memories.filter}
					class="select-dark w-full text-sm"
				>
					<option value="all">{memoryTexts.memories.allCategories}</option>
					<option value="ongoing">{memoryTexts.memories.stillOpen}</option>
					{#each MEMORY_TYPE_ORDER as value (value)}
						<option {value}>{memoryTypeLabel(value)}</option>
					{/each}
				</select>
			</div>
		</div>
		<SupportNotice support={supportFor(searchQuery)} class="mt-4" />
	</div>

	{#if recentlyDeleted}
		<div
			role="status"
			class="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-4 rounded-2xl border border-violet-glow/30 bg-soft-dark-blue px-4 py-3 text-sm text-pale-silver shadow-2xl md:bottom-6"
		>
			<span>{memoryTexts.memories.forgotten}</span>
			<button
				type="button"
				id="undo-forget"
				onclick={undoDelete}
				class="min-h-11 cursor-pointer px-2 font-bold text-violet-ink hover:text-soft-white md:min-h-8"
			>
				{t.common.undo}
			</button>
		</div>
	{/if}

	{#if isAdding}
		<section
			aria-labelledby="add-memory"
			class="ambient-panel space-y-4 rounded-3xl p-5 shadow-xl md:p-6"
		>
			<h2 id="add-memory" class="text-sm font-bold text-soft-white">
				{memoryTexts.memories.whatToRemember}
			</h2>
			<MemoryForm
				initial={{
					title: '',
					content: '',
					type: selectedType === 'ongoing' ? 'personal_goal' : 'preference',
					importance: 5
				}}
				saveLabel={memoryTexts.memories.rememberThis}
				onCancel={stopAdding}
				onSave={async (fields) => {
					const saved = await memoryStore.addMemory({ ...fields, confidence: 1 });
					if (saved) await stopAdding();
					return saved;
				}}
			/>
		</section>
	{:else}
		<button
			bind:this={addButton}
			type="button"
			onclick={() => (isAdding = true)}
			class="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-cyan-glow/25 px-4 text-sm font-semibold text-cyan-ink transition-colors hover:bg-cyan-glow/10"
		>
			<Plus size={16} aria-hidden="true" />
			{memoryTexts.memories.addYourself}
		</button>
	{/if}

	{#if selectedType === 'all' && !searchQuery.trim()}
		<SimilarMemories memories={memoryStore.list} onForget={forget} />
	{/if}

	{#if memoryStore.failed}
		<Trouble text={t.errors.memoriesNotShown} onRetry={() => memoryStore.loadMemories()} />
	{:else if !memoryStore.loaded}
		<Waiting />
	{:else}
		<div class="grid grid-cols-1 gap-5 md:grid-cols-2">
			{#each filteredMemories.filter(({ id }, index) => index < shown || editing[id]) as memory (memory.id)}
				<MemoryCard
					{memory}
					isHighlighted={highlightedId === memory.id}
					bind:isEditing={
						() => editing[memory.id] ?? false, (isEditing) => (editing[memory.id] = isEditing)
					}
					onForget={() => promptDelete(memory)}
				/>
			{:else}
				<div
					class="col-span-1 rounded-3xl border border-dashed border-slate-gray/10 bg-soft-dark-blue/40 p-10 py-16 text-center text-slate-gray select-none md:col-span-2"
				>
					{@render constellation('mx-auto mb-4 h-20 w-48 text-cyan-ink opacity-70')}
					{#if selectedType === 'ongoing' && !searchQuery.trim()}
						<p class="text-sm font-semibold text-pale-silver">
							{memoryTexts.memories.nothingWaiting}
						</p>
						<p class="mx-auto mt-1 max-w-sm text-sm">
							{memoryTexts.memories.nothingWaitingNote}
						</p>
					{:else if searchQuery.trim() || selectedType !== 'all'}
						<p class="text-sm font-semibold text-pale-silver">{memoryTexts.memories.noMatch}</p>
						<p class="mx-auto mt-1 max-w-sm text-sm">{memoryTexts.memories.noMatchNote}</p>
					{:else}
						<p class="text-sm font-semibold text-pale-silver">{memoryTexts.memories.none}</p>
						<p class="mx-auto mt-1 max-w-sm text-sm">
							{memoryTexts.memories.noneNote}
						</p>
						<a
							href={resolveRoute('/chat')}
							class="primary-action mt-4 inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-bold md:min-h-9"
						>
							{memoryTexts.memories.goToChat}
						</a>
					{/if}
				</div>
			{/each}
		</div>
		{#if filteredMemories.length > shown}
			<button
				type="button"
				onclick={() => (shown += PAGE_SIZE)}
				class="min-h-11 cursor-pointer rounded-xl border border-slate-gray/15 px-4 text-sm font-semibold text-pale-silver hover:border-cyan-glow/40 hover:text-soft-white"
			>
				{memoryTexts.memories.showMore(filteredMemories.length - shown)}
			</button>
		{/if}
	{/if}

	{#if memoryStore.list.length > 0}
		<section
			class="space-y-2 border-t border-soft-red/15 pt-6"
			aria-labelledby="memories-danger-zone"
		>
			<h2 id="memories-danger-zone" class="text-sm font-bold text-soft-red/90">
				{memoryTexts.memories.dangerZone}
			</h2>
			<p class="text-sm text-slate-gray">
				{memoryTexts.memories.forgetEverything}
			</p>
			<button
				type="button"
				onclick={promptClearAll}
				class="-mx-2 min-h-11 cursor-pointer rounded-lg px-2 text-sm font-semibold text-soft-red/80 underline-offset-4 hover:text-soft-red hover:underline md:min-h-9"
			>
				{memoryTexts.memories.clearAll}
			</button>
		</section>
	{/if}

	<Dialog
		bind:open={deleteDialogOpen}
		title={memoryTexts.memories.forgetTitle}
		description={memoryToDelete
			? memoryTexts.memories.forgetDescription(memoryToDelete.title)
			: memoryTexts.memories.forgetDescriptionShort}
		variant="destructive"
		confirmLabel={memoryTexts.memories.forgetConfirm}
		onconfirm={confirmDelete}
		oncancel={cancelDelete}
	/>

	<Dialog
		bind:open={clearAllDialogOpen}
		title={memoryTexts.memories.clearTitle}
		description={memoryTexts.memories.clearDescription}
		variant="destructive"
		confirmLabel={memoryTexts.memories.clearConfirm}
		onconfirm={confirmClearAll}
	/>
</div>
