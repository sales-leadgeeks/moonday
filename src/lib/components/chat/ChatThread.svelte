<script lang="ts">
	import { chatTexts } from '$lib/i18n/chat-page';
	import { formatDate } from '$lib/i18n';
	import { tick, untrack } from 'svelte';
	import { chatStore, type ChatMessage, type Conversation } from '$lib/stores/chat.svelte';
	import ChatBubble from '$lib/components/ChatBubble.svelte';
	import type { DailyContinuity } from '$lib/types/continuity';
	import UsedMemories from './UsedMemories.svelte';
	import Trouble from '$lib/components/Trouble.svelte';
	import Waiting from '$lib/components/Waiting.svelte';
	import { characterStore } from '$lib/stores/character.svelte';
	import { settingsStore } from '$lib/stores/settings.svelte';
	import { replyAnnouncement, shouldAnnounce } from '$lib/chat/announce';

	let {
		activeConv,
		messages,
		activeCompanionName,
		awaitingFirstToken,
		emptyAssistantShellId,
		hasConversationMessages,
		lastAssistantId,
		showStarterPrompts,
		continuity,
		starterPrompts,
		onSend,
		onOpenCoViewer,
		onDismissDailyPrompt,
		onLoadEarlier,
		onLoadLater,
		onToNewest,
		scrollContainer = $bindable(null),
		threadContent = $bindable(null),
		onscroll
	}: {
		activeConv: Conversation | null | undefined;
		messages: ChatMessage[];
		activeCompanionName: string;
		awaitingFirstToken: boolean;
		emptyAssistantShellId: string | null;
		hasConversationMessages: boolean;
		lastAssistantId: string | undefined;
		showStarterPrompts: boolean;
		/** What to open the day with, if anything. */
		continuity: DailyContinuity | null;
		starterPrompts: string[];
		onSend: (text: string) => unknown;
		onOpenCoViewer: () => void;
		onDismissDailyPrompt: () => void;
		onLoadEarlier: () => void;
		onLoadLater: () => void;
		onToNewest: () => void;
		scrollContainer?: HTMLDivElement | null;
		threadContent?: HTMLDivElement | null;
		onscroll: () => void;
	} = $props();

	const pageButtonClass =
		'min-h-11 cursor-pointer rounded-full border border-cyan-glow/15 bg-deep-navy/50 px-4 text-xs font-semibold text-pale-silver transition-colors hover:border-cyan-glow/40 hover:text-soft-white disabled:cursor-wait disabled:opacity-60';
	const suggestions = $derived(
		chatStore.pendingMemories.filter(
			({ sourceConversationId }) => sourceConversationId === activeConv?.id
		)
	);

	const day = ({ createdAt }: ChatMessage) => new Date(createdAt).toDateString();
	/** Where a new day begins. A conversation of today needs no date. */
	const startsDay = (message: ChatMessage, before: ChatMessage | undefined) =>
		before ? day(message) !== day(before) : day(message) !== new Date().toDateString();
	function dayOf({ createdAt }: ChatMessage) {
		const isThisYear = new Date(createdAt).getFullYear() === new Date().getFullYear();
		return formatDate(createdAt, {
			weekday: 'long',
			month: 'long',
			day: 'numeric',
			...(isThisYear ? {} : { year: 'numeric' })
		});
	}

	// The page may have been opened while the answer was still being written.
	$effect(() => {
		if (chatStore.awaitsReply) untrack(() => void chatStore.lookForReply());
	});

	// Screen-reader announcement of a finished reply. Only fires when streaming
	// falls to false (never per token); clearing first lets identical replies re-announce.
	let announcement = $state('');
	let wasStreaming = false;
	let wasIn: string | undefined;
	$effect(() => {
		const streaming = chatStore.isStreamingHere;
		const last = messages[messages.length - 1];
		// Going to another conversation ends no reply.
		const announce = activeConv?.id === wasIn && shouldAnnounce(wasStreaming, streaming, last);
		wasStreaming = streaming;
		wasIn = activeConv?.id;
		if (!announce || !last) return;
		const text = replyAnnouncement(activeCompanionName, last.content);
		announcement = '';
		void tick().then(() => {
			announcement = text;
		});
	});
</script>

<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</div>
<div
	bind:this={scrollContainer}
	{onscroll}
	id="chat-thread"
	role="region"
	aria-label={chatTexts.chat.messages}
	tabindex="-1"
	class="min-h-0 flex-1 scroll-pt-2 overflow-y-auto overscroll-contain px-1 pt-2 outline-none"
>
	<div bind:this={threadContent}>
		{#if activeConv && chatStore.hasOlderMessages[activeConv.id]}
			<div class="flex justify-center py-3">
				<button
					type="button"
					onclick={onLoadEarlier}
					disabled={chatStore.loadingOlderConversationId === activeConv.id ||
						chatStore.isReplyingHere}
					class={pageButtonClass}
				>
					{chatStore.loadingOlderConversationId === activeConv.id
						? chatTexts.chat.loadingEarlier
						: chatTexts.chat.loadEarlier}
				</button>
			</div>
		{/if}
		{#if chatStore.isOpening && messages.length === 0}
			<Waiting text={chatTexts.chat.lookingForLast} class="justify-center py-10" />
		{:else if !hasConversationMessages && !awaitingFirstToken && !chatStore.loadFailed}
			<div class="mx-auto max-w-lg px-4 pt-8 pb-2 text-center select-none">
				<p class="font-display text-lg font-semibold text-soft-white">
					{chatTexts.chat.emptyGreeting(characterStore.ownName)}
				</p>
				<p class="mt-1 text-sm text-slate-gray">
					{chatTexts.chat.startAnywhere}
				</p>
			</div>
		{/if}
		{#each messages as msg, index (msg.key ?? msg.id)}
			{#if msg.role !== 'system' && msg.id !== emptyAssistantShellId}
				{#if startsDay(msg, messages[index - 1])}
					<p class="mt-6 mb-2 text-center text-xs font-semibold text-slate-gray short:mt-3">
						<time datetime={msg.createdAt}>{dayOf(msg)}</time>
					</p>
				{/if}
				<ChatBubble
					message={msg}
					characterName={activeCompanionName}
					isLastAssistant={msg.id === lastAssistantId}
				/>
			{/if}
		{/each}

		<!-- The conversation opens at its end, so that is where a new day begins. -->
		{#if continuity && !(activeConv && chatStore.hasNewerMessages[activeConv.id])}
			<div class="mt-6">
				<!-- Loaded when they are there: most conversations have neither. -->
				{#await import('./DailyContinuityCard.svelte') then { default: DailyContinuityCard }}
					<DailyContinuityCard {continuity} {onSend} onDismiss={onDismissDailyPrompt} />
				{/await}
			</div>
		{/if}
		{#if activeConv && chatStore.hasNewerMessages[activeConv.id]}
			<div class="flex justify-center gap-2 py-3">
				<button
					type="button"
					onclick={onLoadLater}
					disabled={chatStore.isLoadingNewer}
					class={pageButtonClass}
				>
					{chatStore.isLoadingNewer ? chatTexts.chat.loadingLater : chatTexts.chat.loadLater}
				</button>
				<button type="button" onclick={onToNewest} class={pageButtonClass}>
					{chatTexts.chat.toNewest}
				</button>
			</div>
		{/if}

		<!-- After the reply they belong to, and only once it is complete, so nothing jumps while it is read. -->
		{#if !awaitingFirstToken && !chatStore.isStreamingHere}
			{#if chatStore.memoriesUsedHere.length > 0}
				<UsedMemories />
			{/if}
			{#if suggestions.length > 0}
				{#await import('./MemorySuggestions.svelte') then { default: MemorySuggestions }}
					<MemorySuggestions {suggestions} />
				{:catch}
					<Trouble text={chatTexts.chat.composerNotLoaded} onRetry={() => location.reload()} />
				{/await}
			{/if}
		{/if}

		{#if chatStore.awaitsReply && !chatStore.error}
			<!-- The reply was stopped or failed, possibly before this page was opened. -->
			<div class="my-4 flex flex-wrap items-center gap-2 px-1 text-xs text-slate-gray">
				<span role="status">
					{chatStore.isLookingForReply
						? chatTexts.chat.mayStillCome(activeCompanionName)
						: chatTexts.chat.notAnswered(activeCompanionName)}
				</span>
				<button
					type="button"
					onclick={() => chatStore.retryLastMessage()}
					disabled={chatStore.isBusy}
					class="message-action min-h-11 rounded-lg border border-cyan-glow/20 px-3 font-semibold text-cyan-ink hover:border-cyan-glow/50 md:min-h-8"
				>
					{chatTexts.chat.getAReply}
				</button>
			</div>
		{/if}

		{#if settingsStore.isLocalModelGone && settingsStore.offer.providers.length > 0}
			<!-- Somebody could answer. Who gets these words is for the user to say. -->
			{#await import('$lib/components/ProviderSelector.svelte') then { default: ProviderSelector }}
				<div class="mx-auto my-6 w-full max-w-lg"><ProviderSelector /></div>
			{/await}
		{:else if !settingsStore.answering && !awaitingFirstToken}
			{#await import('./NobodyAnswers.svelte') then { default: NobodyAnswers }}
				<NobodyAnswers />
			{/await}
		{:else if showStarterPrompts && settingsStore.answering && !chatStore.isOpening && !chatStore.loadFailed}
			<div class="mx-auto w-full max-w-lg px-2 pt-3 pb-6 text-center">
				<p class="font-display text-sm font-semibold text-pale-silver">
					{chatTexts.chat.needAnOpening}
				</p>
				<p class="mt-1 text-xs text-slate-gray">{chatTexts.chat.borrowOne}</p>
				<div class="mt-4 grid gap-2 text-left">
					{#each starterPrompts as prompt (prompt)}
						<button
							type="button"
							onclick={() => onSend(prompt)}
							disabled={chatStore.isBusy}
							class="dark-section w-full cursor-pointer rounded-2xl px-4 py-3 text-sm text-pale-silver transition-colors hover:border-cyan-glow/35 hover:bg-cyan-glow/8 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{prompt}
						</button>
					{/each}
					<button
						type="button"
						onclick={onOpenCoViewer}
						class="w-full cursor-pointer rounded-2xl border border-violet-glow/25 bg-violet-glow/8 px-4 py-3 text-sm text-pale-silver transition-colors hover:bg-violet-glow/15"
					>
						{chatTexts.chat.bringDrama}
					</button>
				</div>
			</div>
		{/if}

		<!-- Thinking Bubbles -->
		{#if awaitingFirstToken}
			<div class="my-4 flex w-full animate-pulse justify-start" aria-live="polite">
				<div class="flex max-w-[70%] flex-col gap-1">
					<div class="px-1 text-xs text-slate-gray select-none">
						<span class="font-medium text-moon-amber/90">{activeCompanionName}</span>
						<span>{chatTexts.chat.isThinking}</span>
					</div>
					<div
						class="dark-section flex items-center gap-1 rounded-2xl rounded-tl-none px-4 py-3 text-sm text-slate-gray"
					>
						<span class="h-2 w-2 animate-bounce rounded-full bg-slate-gray/40"></span>
						<span
							class="h-2 w-2 animate-bounce rounded-full bg-slate-gray/40"
							style="animation-delay: 0.15s"
						></span>
						<span
							class="h-2 w-2 animate-bounce rounded-full bg-slate-gray/40"
							style="animation-delay: 0.3s"
						></span>
					</div>
				</div>
			</div>
		{/if}
	</div>
</div>
