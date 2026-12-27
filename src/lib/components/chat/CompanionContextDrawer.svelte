<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { t } from '$lib/i18n';
	import { resolveRoute } from '$app/paths';
	import { chatStore, type Conversation } from '$lib/stores/chat.svelte';
	import { memoryStore } from '$lib/stores/memory.svelte';
	import Drawer from '$lib/components/Drawer.svelte';
	import Trouble from '$lib/components/Trouble.svelte';
	import Waiting from '$lib/components/Waiting.svelte';
	import { memoryTypeLabel } from '$lib/memory/labels';
	import ProviderSelector from '$lib/components/ProviderSelector.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { X } from 'lucide-svelte';

	let {
		open = $bindable(false),
		activeConv,
		activeCompanionName,
		onClearChat
	}: {
		open?: boolean;
		activeConv: Conversation | null | undefined;
		activeCompanionName: string;
		onClearChat: () => void;
	} = $props();

	$effect(() => {
		if (open && !memoryStore.loaded) void memoryStore.loadMemories();
	});

	/** The newest; all of them are on their own page, one link away. */
	const SHOWN = 30;
</script>

<Drawer
	bind:open
	side="right"
	label={chatTexts.chat.companionContext}
	class="w-screen bg-surface-raised sm:w-80"
>
	<div class="flex h-full flex-col p-6">
		<div class="mb-6 flex items-center justify-between border-b border-slate-gray/10 pb-4">
			<h2 class="font-display font-bold text-soft-white">{chatTexts.chat.companionContext}</h2>
			<button
				type="button"
				onclick={() => (open = false)}
				class="icon-button h-11 w-11 text-slate-gray md:h-9 md:w-9"
				title={chatTexts.chat.closeCompanionContext}
				aria-label={chatTexts.chat.closeCompanionContext}
			>
				<X size={18} aria-hidden="true" />
			</button>
		</div>

		<!-- Drawer Scrollable Content -->
		<div class="flex-1 space-y-6 overflow-y-auto pr-1">
			<!-- Recalled Memories Panel -->
			<div class="space-y-3">
				<div
					class="flex items-center justify-between text-xs font-bold tracking-wider text-slate-gray uppercase"
				>
					<span>{chatTexts.chat.savedMemories(memoryStore.list.length)}</span>
					<a
						href={resolveRoute('/memories')}
						class="text-xs text-cyan-ink normal-case hover:underline"
					>
						{t.common.manage}
					</a>
				</div>

				<!-- It scrolls, so a keyboard has to reach it. -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div
					class="max-h-[220px] space-y-2 overflow-y-auto"
					role="group"
					aria-label={chatTexts.chat.savedMemories(memoryStore.list.length)}
					tabindex="0"
				>
					{#if memoryStore.failed}
						<Trouble text={t.errors.memoriesNotShown} onRetry={() => memoryStore.loadMemories()} />
					{:else if !memoryStore.loaded}
						<Waiting />
					{/if}
					{#each memoryStore.list.slice(0, SHOWN) as memory (memory.id)}
						<div
							class="space-y-1 rounded-xl border border-slate-gray/5 bg-deep-navy/55 p-3 text-xs"
						>
							<div class="flex items-center justify-between">
								<span class="max-w-[120px] truncate font-bold text-pale-silver">
									{memory.title}
								</span>
								<span
									class="rounded bg-slate-gray/10 px-1 text-xs tracking-wide text-slate-gray uppercase"
								>
									{memoryTypeLabel(memory.type)}
								</span>
							</div>
							<p class="text-xs leading-normal text-slate-gray">{memory.content}</p>
						</div>
					{/each}
					{#if memoryStore.loaded && memoryStore.list.length === 0}
						<div
							class="rounded-xl border border-dashed border-slate-gray/10 bg-deep-navy/35 p-3 py-6 text-center text-xs text-slate-gray"
						>
							{chatTexts.chat.noMemoriesYet}
						</div>
					{/if}
				</div>
			</div>

			<!-- AI Settings (Provider & active character specs) -->
			<div class="space-y-4 border-t border-slate-gray/10 pt-4">
				<!-- Provider Selector -->
				<ProviderSelector />

				<!-- Response language: lives in the header on md+, here on mobile -->
				<div class="space-y-1 md:hidden">
					<label
						class="block text-xs font-semibold tracking-wider text-slate-gray uppercase"
						for="response-language-drawer"
					>
						{chatTexts.chat.responseLanguage}
					</label>
					<select
						id="response-language-drawer"
						value={settingsStore.responseLanguage}
						onchange={(event) =>
							settingsStore.setResponseLanguage(
								(event.currentTarget as HTMLSelectElement).value as 'auto' | 'en' | 'id'
							)}
						class="select-dark min-h-11 w-full py-1 text-xs"
					>
						<option value="auto">{chatTexts.chat.autoLanguage}</option>
						<option value="en">{t.common.english}</option>
						<option value="id">{t.common.indonesian}</option>
					</select>
				</div>

				<!-- Quick companion info -->
				<div class="space-y-1">
					<p class="block text-xs font-semibold tracking-wider text-slate-gray uppercase">
						{chatTexts.chat.activeCompanion}
					</p>
					<div
						class="flex items-center justify-between rounded-xl border border-slate-gray/5 bg-deep-navy/55 p-3"
					>
						<span class="text-xs font-bold text-pale-silver">{activeCompanionName}</span>
						<a href={resolveRoute('/settings')} class="text-xs text-cyan-ink hover:underline">
							{t.common.change}
						</a>
					</div>
				</div>

				<!-- The page with its messages is behind this. -->
				{#if chatStore.error && chatStore.errorSource === 'action'}
					<p
						role="alert"
						class="rounded-xl border border-soft-red/20 bg-soft-red/10 p-3 text-xs text-soft-red"
					>
						{chatStore.error}
					</p>
				{/if}

				<!-- Per-conversation memory switch -->
				<div
					class="flex items-center justify-between rounded-xl border border-slate-gray/5 bg-deep-navy/55 p-3"
				>
					<div class="flex flex-col">
						<span class="text-xs font-semibold text-pale-silver">
							{chatTexts.chat.suggestFromThisChat}
						</span>
						<span class="text-xs text-slate-gray">
							{activeConv?.memoryExtractionEnabled === false
								? chatTexts.chat.suggestFromThisChatOff
								: chatTexts.chat.suggestFromThisChatOn}
						</span>
					</div>
					<button
						onclick={() =>
							activeConv &&
							chatStore.setConversationMemoryExtraction(
								activeConv.id,
								activeConv.memoryExtractionEnabled === false
							)}
						aria-label={chatTexts.chat.toggleMemories}
						aria-pressed={activeConv?.memoryExtractionEnabled !== false}
						disabled={!activeConv}
						class="h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-300 disabled:cursor-not-allowed {activeConv?.memoryExtractionEnabled !==
						false
							? 'bg-cyan-glow'
							: 'bg-slate-gray/30'}"
					>
						<div
							class="h-5 w-5 rounded-full border border-cyan-glow/35 bg-deep-navy transition-transform duration-300"
							class:translate-x-5={activeConv?.memoryExtractionEnabled !== false}
						></div>
					</button>
				</div>
			</div>
		</div>

		<!-- Drawer Footer Action -->
		<div class="mt-4 border-t border-slate-gray/10 pt-4">
			<button
				onclick={onClearChat}
				class="min-h-11 w-full cursor-pointer rounded-xl border border-soft-red/20 px-3 py-2 text-xs font-semibold text-soft-red transition-all duration-300 hover:bg-soft-red/10"
			>
				{chatTexts.chat.clearHistory}
			</button>
		</div>
	</div>
</Drawer>
