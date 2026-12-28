<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { t } from '$lib/i18n';
	import { tick, type Snippet } from 'svelte';
	import Dialog from '$lib/components/Dialog.svelte';
	import Waiting from '$lib/components/Waiting.svelte';
	import { chatStore, type Conversation } from '$lib/stores/chat.svelte';
	import { Edit3, MessageCircle, Plus, Trash2 } from 'lucide-svelte';
	import { conversationPreview, formatConversationDate } from '$lib/conversationPresentation';
	import { supportFor } from '$lib/stores/support.svelte';

	let {
		onSelect,
		closeControl
	}: {
		onSelect?: (id: string) => void;
		/** Placed next to "new conversation", so the two never overlap. */
		closeControl?: Snippet;
	} = $props();

	let renameId = $state<string | null>(null);
	let renameValue = $state('');
	/** Older ones follow when asked for; the search finds every one. */
	const PAGE_SIZE = 40;
	let shown = $state(PAGE_SIZE);
	let toDelete = $state.raw<Conversation | null>(null);
	let deleteOpen = $state(false);
	let list = $state<HTMLDivElement | null>(null);

	function handleSelect(id: string) {
		chatStore.selectConversation(id);
		onSelect?.(id);
	}

	async function startConversation() {
		const conversation = await chatStore.createNewConversation();
		if (conversation) onSelect?.(conversation.id);
	}

	function startRename(conversation: Conversation) {
		renameId = conversation.id;
		renameValue = conversation.title;
	}

	async function saveRename() {
		const id = renameId;
		const title = renameValue.trim();
		if (!id) return;
		const current = chatStore.conversations.find((conversation) => conversation.id === id)?.title;
		// Left empty or as it was: there is nothing to save.
		if (!title || title === current) return endRename(id);
		if (await chatStore.updateConversationTitle(id, title)) await endRename(id);
	}

	/** Where the field was, there is the conversation again, and it has the focus. */
	async function endRename(id: string | null) {
		// By now another one may be getting its name.
		if (renameId !== id) return;
		const hadFocus = list?.contains(document.activeElement);
		renameId = null;
		await tick();
		if (id && hadFocus) {
			list?.querySelector<HTMLElement>(`[data-conversation="${CSS.escape(id)}"]`)?.focus();
		}
	}

	async function handleRenameKeyDown(event: KeyboardEvent) {
		if (event.key === 'Enter') {
			// The focus goes to the conversation below, and the same key press must not open it.
			event.preventDefault();
			await saveRename();
		}
		if (event.key !== 'Escape') return;
		// The drawer around it stays open.
		event.preventDefault();
		event.stopPropagation();
		await endRename(renameId);
	}

	async function createConversation() {
		const conversation = await chatStore.createNewConversation();
		if (conversation) onSelect?.(conversation.id);
	}
</script>

<div
	class="flex h-full min-h-0 flex-col bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-surface-raised)_72%,transparent),color-mix(in_srgb,var(--color-deep-navy)_45%,transparent))] p-4"
>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
		<div>
			<h2 class="font-display text-sm font-semibold text-soft-white">
				{chatTexts.conversationList.recentMoments}
			</h2>
			<p class="mt-0.5 text-xs text-slate-gray">{chatTexts.conversationList.leftOpen}</p>
		</div>
		<div class="flex items-center gap-1">
			<button
				type="button"
				onclick={createConversation}
				class="icon-button h-11 w-11 text-cyan-ink md:h-9 md:w-9"
				title={t.history.startNew}
				aria-label={t.history.startNew}
			>
				<Plus size={18} aria-hidden="true" />
			</button>
			{@render closeControl?.()}
		</div>
	</div>

	<!-- In the drawer, the page with its messages is behind this. -->
	{#if closeControl && chatStore.error && chatStore.errorSource === 'action'}
		<p
			role="alert"
			class="mb-3 rounded-xl border border-soft-red/20 bg-soft-red/10 p-3 text-xs text-soft-red"
		>
			{chatStore.error}
		</p>
	{/if}
	<div bind:this={list} class="@container flex-1 space-y-2 overflow-y-auto pr-1">
		{#each chatStore.conversations.slice(0, shown) as conversation (conversation.id)}
			{@const isActive = chatStore.activeId === conversation.id}
			<article
				class="group relative rounded-2xl border p-3 transition-colors {isActive
					? 'border-cyan-glow/35 bg-cyan-glow/10 shadow-[inset_3px_0_0_var(--color-glow-cyan),0_0_22px_color-mix(in_srgb,var(--color-glow-cyan)_6%,transparent)]'
					: 'border-transparent bg-deep-navy/20 hover:border-cyan-glow/12 hover:bg-deep-navy/40'}"
				aria-current={isActive ? 'page' : undefined}
			>
				{#if renameId === conversation.id}
					<input
						type="text"
						bind:value={renameValue}
						onblur={saveRename}
						onkeydown={handleRenameKeyDown}
						aria-label={chatTexts.conversationList.titleField}
						{@attach (field) => {
							field.focus();
							field.select();
						}}
						class="w-full rounded-lg border border-cyan-glow/40 bg-deep-navy px-2 py-1.5 text-sm text-soft-white"
					/>
				{:else}
					<button
						type="button"
						onclick={() => handleSelect(conversation.id)}
						data-conversation={conversation.id}
						class="block w-full pr-12 text-left @max-[14rem]:pr-0! [@media(hover:none)]:pr-24"
					>
						<span class="line-clamp-2 text-sm leading-5 font-semibold text-pale-silver">
							{conversation.title}
						</span>
						<span class="mt-1 line-clamp-1 text-xs leading-5 text-slate-gray">
							{conversationPreview(
								conversation,
								chatStore.hasNewerMessages[conversation.id]
									? undefined
									: chatStore.messages[conversation.id],
								(text) => supportFor(text) !== null
							)}
						</span>
						<span class="mt-1.5 block text-xs font-medium text-slate-gray">
							{formatConversationDate(conversation.updatedAt)}
						</span>
					</button>

					<div
						class="absolute top-2 right-2 flex w-fit gap-0.5 rounded-lg bg-soft-dark-blue/90 p-0.5 opacity-0 shadow-lg transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 @max-[14rem]:static @max-[14rem]:mt-2 [@media(hover:none)]:opacity-100"
					>
						<button
							type="button"
							onclick={() => startRename(conversation)}
							class="icon-button h-11 w-11 text-slate-gray hover:text-cyan-ink md:h-7 md:w-7"
							title={chatTexts.conversationList.rename}
							aria-label={chatTexts.conversationList.renameNamed(conversation.title)}
						>
							<Edit3 size={14} aria-hidden="true" />
						</button>
						{#if chatStore.conversations.length > 1}
							<button
								type="button"
								onclick={() => {
									toDelete = conversation;
									deleteOpen = true;
								}}
								class="icon-button h-11 w-11 text-slate-gray hover:text-soft-red md:h-7 md:w-7"
								title={chatTexts.conversationList.deleteOne}
								aria-label={chatTexts.conversationList.deleteNamed(conversation.title)}
							>
								<Trash2 size={14} aria-hidden="true" />
							</button>
						{/if}
					</div>
				{/if}
			</article>
		{:else}
			{#if chatStore.isLoading}
				<Waiting class="justify-center py-10" />
			{:else if chatStore.loadFailed}
				<!-- What happened, and another try, stand above the messages. -->
				<p class="px-4 py-10 text-center text-sm text-slate-gray">
					{t.errors.conversationsNotLoadedShort}
				</p>
			{:else}
				<div class="flex flex-col items-center py-10 text-center text-slate-gray">
					<MessageCircle size={24} class="mb-2" aria-hidden="true" />
					<p class="text-sm font-semibold text-pale-silver">{chatTexts.conversationList.none}</p>
					<p class="mt-1 max-w-[16rem] text-xs">
						{chatTexts.conversationList.noneNote}
					</p>
					<p class="mt-1 max-w-[16rem] text-xs">
						{chatTexts.conversationList.noneMemory}
					</p>
					<button
						type="button"
						class="primary-action mt-4 inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-bold md:min-h-9"
						onclick={startConversation}
					>
						{chatTexts.conversationList.startOne}
					</button>
				</div>
			{/if}
		{/each}
		{#if chatStore.conversations.length > shown}
			<button
				type="button"
				onclick={() => (shown += PAGE_SIZE)}
				class="min-h-11 w-full cursor-pointer rounded-xl text-sm font-semibold text-pale-silver hover:bg-soft-white/5"
			>
				{t.history.moreEntries}
			</button>
		{/if}
	</div>
</div>

<Dialog
	bind:open={deleteOpen}
	title={chatTexts.conversationList.deleteTitle(toDelete?.title ?? '')}
	description={chatTexts.chat.clearDescription}
	variant="destructive"
	confirmLabel={t.common.delete}
	onconfirm={async () => {
		if (toDelete) await chatStore.deleteConversation(toDelete.id);
		await tick();
		if (document.activeElement === document.body) list?.querySelector('button')?.focus();
	}}
/>
