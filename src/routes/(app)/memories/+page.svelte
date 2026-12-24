<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { resolveRoute } from '$app/paths';
	import { prefersReducedMotion } from 'svelte/motion';
	import { memoryStore, type Memory } from '$lib/stores/memory.svelte';
	import { uiStore } from '$lib/stores/ui.svelte';
	import Dialog from '$lib/components/Dialog.svelte';
	import MemoryCard from '$lib/components/memories/MemoryCard.svelte';
	import MemoryForm from '$lib/components/memories/MemoryForm.svelte';
	import SimilarMemories from '$lib/components/memories/SimilarMemories.svelte';
	import { MEMORY_TYPE_LABELS, memoryTypeLabel } from '$lib/memory/labels';
	import { isOngoingType } from '$lib/types/memory';
	import { Plus } from 'lucide-svelte';

	let searchQuery = $state('');
	/** A kind of memory, all of them, or the goals and threads that are not done. */
	let selectedType = $state<string>('all');

	let isAdding = $state(false);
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
		if (!memoryStore.list.some((memory) => memory.id === id)) {
			focusStatus = 'That memory is no longer saved.';
			return;
		}
		focusStatus = null;
		await tick();
		const card = document.querySelector<HTMLElement>(`[data-memory-id="${CSS.escape(id)}"]`);
		if (!card) return;
		card.scrollIntoView({
			behavior: prefersReducedMotion.current ? 'auto' : 'smooth',
			block: 'center'
		});
		card.focus({ preventScroll: true });
		highlightedId = id;
		if (highlightTimer) clearTimeout(highlightTimer);
		highlightTimer = setTimeout(() => {
			highlightedId = null;
			highlightTimer = null;
		}, 2000);
	}

	onMount(() => {
		const focusId = page.url.searchParams.get('focus');
		if (page.url.searchParams.get('show') === 'ongoing') selectedType = 'ongoing';
		void memoryStore.loadMemories().then(() => {
			if (focusId) void focusMemory(focusId);
		});
		return () => {
			if (highlightTimer) clearTimeout(highlightTimer);
		};
	});

	// Filtered memories list based on search and type selector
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

		return list;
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
		}, 6000);
	}

	function cancelDelete() {
		memoryToDelete = null;
	}

	async function undoDelete() {
		if (!recentlyDeleted) return;
		const { type, title, content, importance, confidence, completedAt } = recentlyDeleted;
		recentlyDeleted = null;
		if (undoTimer) clearTimeout(undoTimer);
		undoTimer = null;
		const restored = await memoryStore.addMemory({ type, title, content, importance, confidence });
		if (restored && completedAt) await memoryStore.setCompleted(memoryStore.list[0].id, true);
	}

	function promptClearAll() {
		clearAllDialogOpen = true;
	}

	async function confirmClearAll() {
		clearAllDialogOpen = false;
		const cleared = await memoryStore.clearAllMemories();
		if (!cleared) {
			uiStore.setNotice('Unable to clear saved memories. Please try again.', 'error');
		}
	}
</script>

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

<div class="space-y-8 select-none">
	<!-- Page Header -->
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div class="space-y-2">
			<p class="eyebrow">Your constellation</p>
			<h1 class="font-display text-3xl font-extrabold tracking-tight text-soft-white">
				Things worth remembering
			</h1>
			<p class="text-sm text-slate-gray">
				The useful details you chose to keep — editable, private, and never set in stone.
			</p>
		</div>
		{@render constellation('hidden h-24 w-56 shrink-0 text-cyan-glow sm:block')}
	</div>

	<p role="status" class="text-sm text-slate-gray empty:hidden">{focusStatus ?? ''}</p>

	<!-- Filter and Search Toolbar -->
	<div class="ambient-panel space-y-4 rounded-3xl p-5 shadow-xl md:p-6">
		<div class="flex flex-col md:flex-row gap-4 items-center justify-between">
			<!-- Search Bar -->
			<div class="w-full md:flex-1 relative">
				<span
					class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-gray"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						stroke-width="2.5"
						stroke="currentColor"
						class="w-4 h-4"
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
					placeholder="Search memories by keyword..."
					aria-label="Search memories"
					class="w-full min-h-11 pl-10 pr-4 py-2.5 text-sm rounded-xl bg-deep-navy border border-slate-gray/10 text-soft-white placeholder-slate-gray focus:border-violet-glow/30 transition-all duration-300"
				/>
			</div>

			<!-- Filter Type Dropdown -->
			<div class="w-full md:w-60">
				<select
					bind:value={selectedType}
					aria-label="Filter by category"
					class="select-dark w-full text-sm"
				>
					<option value="all">All categories</option>
					<option value="ongoing">Still open: goals and threads</option>
					{#each MEMORY_TYPE_LABELS as { value, label } (value)}
						<option {value}>{label}</option>
					{/each}
				</select>
			</div>
		</div>
	</div>

	{#if recentlyDeleted}
		<div
			role="status"
			class="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4 px-4 py-3 rounded-2xl bg-soft-dark-blue border border-violet-glow/30 shadow-2xl text-sm text-pale-silver"
		>
			<span>Memory forgotten.</span>
			<button
				type="button"
				onclick={undoDelete}
				class="min-h-11 px-2 font-bold text-violet-glow hover:text-soft-white cursor-pointer md:min-h-8"
			>
				Undo
			</button>
		</div>
	{/if}

	{#if isAdding}
		<section
			aria-labelledby="add-memory"
			class="ambient-panel space-y-4 rounded-3xl p-5 shadow-xl md:p-6"
		>
			<h2 id="add-memory" class="text-sm font-bold text-soft-white">
				What should MOONDAY remember?
			</h2>
			<MemoryForm
				initial={{
					title: '',
					content: '',
					type: selectedType === 'ongoing' ? 'personal_goal' : 'preference',
					importance: 5
				}}
				saveLabel="Remember this"
				onCancel={() => (isAdding = false)}
				onSave={async (fields) => {
					const saved = await memoryStore.addMemory({ ...fields, confidence: 1 });
					if (saved) isAdding = false;
					return saved;
				}}
			/>
		</section>
	{:else}
		<button
			type="button"
			onclick={() => (isAdding = true)}
			class="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-cyan-glow/25 px-4 text-sm font-semibold text-cyan-glow transition-colors hover:bg-cyan-glow/10"
		>
			<Plus size={16} aria-hidden="true" /> Add something yourself
		</button>
	{/if}

	{#if selectedType === 'all' && !searchQuery.trim()}
		<SimilarMemories memories={memoryStore.list} onForget={forget} />
	{/if}

	<!-- Memories Grid List -->
	<div class="grid grid-cols-1 md:grid-cols-2 gap-5">
		{#each filteredMemories as memory (memory.id)}
			<MemoryCard
				{memory}
				isHighlighted={highlightedId === memory.id}
				onForget={() => promptDelete(memory)}
			/>
		{:else}
			<div
				class="col-span-1 md:col-span-2 bg-soft-dark-blue/40 border border-dashed border-slate-gray/10 rounded-3xl p-10 text-center text-slate-gray select-none py-16"
			>
				{@render constellation('mx-auto mb-4 h-20 w-48 text-cyan-glow opacity-70')}
				{#if selectedType === 'ongoing' && !searchQuery.trim()}
					<p class="text-sm font-semibold text-pale-silver">Nothing is waiting.</p>
					<p class="text-sm max-w-sm mx-auto mt-1">
						A goal, or something you want to be asked about, can go here. MOONDAY may bring one up
						on a new day.
					</p>
				{:else if searchQuery.trim() || selectedType !== 'all'}
					<p class="text-sm font-semibold text-pale-silver">No memories matched your search.</p>
					<p class="text-sm max-w-sm mx-auto mt-1">Try a different word or category.</p>
				{:else}
					<p class="text-sm font-semibold text-pale-silver">Nothing saved yet.</p>
					<p class="text-sm max-w-sm mx-auto mt-1">
						While you chat, MOONDAY may suggest a memory. Each one waits for your approval, and
						anything saved can be edited or forgotten here.
					</p>
					<a
						href={resolveRoute('/chat')}
						class="primary-action mt-4 inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-bold md:min-h-9"
					>
						Go to chat
					</a>
				{/if}
			</div>
		{/each}
	</div>

	{#if memoryStore.list.length > 0}
		<section
			class="space-y-2 border-t border-soft-red/15 pt-6"
			aria-labelledby="memories-danger-zone"
		>
			<h2 id="memories-danger-zone" class="text-sm font-bold text-soft-red/90">Danger zone</h2>
			<p class="text-sm text-slate-gray">
				Forget everything MOONDAY has saved. Your conversations stay as they are.
			</p>
			<button
				type="button"
				onclick={promptClearAll}
				class="-mx-2 min-h-11 cursor-pointer rounded-lg px-2 text-sm font-semibold text-soft-red/80 underline-offset-4 hover:text-soft-red hover:underline md:min-h-9"
			>
				Clear all memories
			</button>
		</section>
	{/if}

	<Dialog
		bind:open={deleteDialogOpen}
		title="Forget this memory?"
		description={memoryToDelete
			? `MOONDAY will forget "${memoryToDelete.title}" and stop using this context in future conversations.`
			: 'MOONDAY will stop using this context in future conversations.'}
		variant="destructive"
		confirmLabel="Forget"
		onconfirm={confirmDelete}
		oncancel={cancelDelete}
	/>

	<Dialog
		bind:open={clearAllDialogOpen}
		title="Forget every saved memory?"
		description="This cannot be undone. Your conversations will not be deleted."
		variant="destructive"
		confirmLabel="Clear all"
		onconfirm={confirmClearAll}
	/>
</div>
